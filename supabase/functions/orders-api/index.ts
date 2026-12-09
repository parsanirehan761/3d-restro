import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey, X-Admin-Key",
};

const STATUS_FLOW = ["pending", "confirmed", "preparing", "ready", "out_for_delivery", "delivered"];

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char] ?? char);
}

function isValidProduct(payload: Record<string, unknown>) {
  return typeof payload.name === "string" && payload.name.trim().length > 0
    && typeof payload.description === "string"
    && typeof payload.category === "string"
    && Number.isFinite(Number(payload.price)) && Number(payload.price) >= 0
    && typeof payload.image === "string" && payload.image.length > 0;
}

function createOrderCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const random = crypto.getRandomValues(new Uint8Array(12));
  return `PF-${Array.from(random, (value) => alphabet[value % alphabet.length]).join("")}`;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  );

  let cachedAdminKey: string | undefined;
  {
    const { data } = await supabase
      .from("app_settings")
      .select("value")
      .eq("key", "admin_key")
      .maybeSingle();
    cachedAdminKey = data?.value;
  }
  const configuredAdminKey = Deno.env.get("ADMIN_KEY")?.trim();
  const expectedKey = configuredAdminKey || (cachedAdminKey === "parsani-admin-2026" ? undefined : cachedAdminKey);

  try {
    const url = new URL(req.url);
    const path = url.pathname.replace(/^.*\/orders-api/, "").replace(/^\//, "");

    // ---------- GET /orders-api/track?code=PF-XXXXXX ----------
    if (req.method === "GET" && path === "track") {
      const code = url.searchParams.get("code")?.trim().toUpperCase();
      if (!code || !/^PF-[A-Z0-9]{6,12}$/.test(code)) {
        return json({ error: "Enter a valid order code (e.g. PF-4F2A9B)" }, 400);
      }
      const { data, error } = await supabase
        .from("orders")
        .select("order_code, status, created_at, total, items, subtotal, tax, delivery_fee, discount, coupon_code, payment_method, payment_status, fulfillment_type, table_number")
        .eq("order_code", code)
        .maybeSingle();
      if (error) return json({ error: "Something went wrong. Try again." }, 500);
      if (!data) return json({ error: "No order found with that code." }, 404);
      return json({ order: data });
    }

    // ---------- GET /orders-api/catalog ----------
    if (req.method === "GET" && path === "catalog") {
      const [products, categories, combos, coupons, offers] = await Promise.all([
        supabase.from("products").select("*").eq("in_stock", true).order("name"),
        supabase.from("categories").select("*").order("sort_order"),
        supabase.from("combos").select("*").order("name"),
        supabase.from("coupons").select("*").eq("enabled", true),
        supabase.from("offers").select("*").eq("enabled", true),
      ]);
      const failure = products.error ?? categories.error ?? combos.error ?? coupons.error ?? offers.error;
      if (failure) return json({ error: "Failed to load the live catalog." }, 500);
      return json({
        products: products.data ?? [],
        categories: categories.data ?? [],
        combos: combos.data ?? [],
        coupons: (coupons.data ?? []).filter((coupon) => !coupon.expires_at || new Date(coupon.expires_at) > new Date()),
        offers: (offers.data ?? []).filter((offer) =>
          (!offer.starts_at || new Date(offer.starts_at) <= new Date())
          && (!offer.ends_at || new Date(offer.ends_at) > new Date())
        ),
      });
    }

    // ---------- POST /orders-api/orders ----------
    if (req.method === "POST" && path === "orders") {
      const payload = await req.json().catch(() => null);
      const fulfillment = payload?.fulfillment_type;
      const tableNumber = Number(payload?.table_number);
      if (!payload || !String(payload.customer_name ?? "").trim() || !String(payload.mobile ?? "").trim()
        || !["dine_in", "takeaway", "delivery"].includes(fulfillment)
        || (fulfillment === "dine_in" && (!Number.isInteger(tableNumber) || tableNumber < 1))
        || !Array.isArray(payload.items) || payload.items.length === 0 || payload.items.length > 50
        || (fulfillment === "delivery" && (!String(payload.address ?? "").trim() || !String(payload.pincode ?? "").trim()))) {
        return json({ error: "Missing required order details." }, 400);
      }

      const items = payload.items as Array<Record<string, unknown>>;
      if (items.some((item) => typeof item.id !== "string" || !item.id
        || !Number.isInteger(Number(item.qty)) || Number(item.qty) < 1 || Number(item.qty) > 50
        || !Number.isFinite(Number(item.price)) || Number(item.price) < 0
        || !Array.isArray(item.options))) {
        return json({ error: "One or more order items are invalid." }, 400);
      }

      const ids = [...new Set(items.map((item) => String(item.id)))];
      const [products, combos] = await Promise.all([
        supabase.from("products").select("id, name, price, image, sizes, in_stock").in("id", ids),
        supabase.from("combos").select("id, name, price, image").in("id", ids),
      ]);
      if (products.error || combos.error) return json({ error: "Unable to validate current menu prices." }, 500);
      const catalog = new Map<string, Record<string, unknown>>();
      for (const product of products.data ?? []) catalog.set(product.id, product);
      for (const combo of combos.data ?? []) catalog.set(combo.id, combo);

      const allowedAddons: Record<string, number> = {
        "Extra Molten Cheese": 30,
        "Peri Peri Dust": 20,
        "Pickled Jalapeños": 25,
        "Mint Mayo Dip": 20,
        "Extra Crispy Veg Patty": 50,
        "Extra Espresso Shot": 35,
        "Whipped Cream Top": 25,
      };
      const normalizedItems = [];
      let subtotal = 0;
      for (const item of items) {
        const product = catalog.get(String(item.id));
        if (!product || product.in_stock === false) {
          return json({ error: "A selected menu item is unavailable. Refresh the menu and try again." }, 400);
        }
        const size = typeof item.size === "string" ? item.size : "";
        const sizeExtra = size === "Medium" ? 50 : size === "Large" ? 100 : 0;
        if (size && (product.sizes as string[] | null)?.includes(size) !== true) {
          return json({ error: "A selected item size is no longer available." }, 400);
        }
        const options = item.options as string[];
        if (options.some((option) => typeof option !== "string" || !(option in allowedAddons))) {
          return json({ error: "An item customization is invalid." }, 400);
        }
        const unitPrice = Number(product.price) + sizeExtra + options.reduce((sum, option) => sum + allowedAddons[option], 0);
        if (Math.abs(unitPrice - Number(item.price)) > 0.01) {
          return json({ error: "A menu price changed. Refresh your cart and try again." }, 409);
        }
        const qty = Number(item.qty);
        subtotal += unitPrice * qty;
        normalizedItems.push({
          id: String(product.id),
          name: String(product.name),
          image: String(product.image),
          price: unitPrice,
          qty,
          size: size || undefined,
          options,
        });
      }
      subtotal = Math.round(subtotal * 100) / 100;
      const tax = Math.round(subtotal * 0.05 * 100) / 100;
      const deliveryFee = fulfillment !== "delivery" || subtotal === 0 || subtotal >= 499 ? 0 : 30;
      let discount = 0;
      let couponCode: string | null = null;
      if (payload.coupon_code) {
        couponCode = String(payload.coupon_code).trim().toUpperCase();
        const { data: coupon, error: couponError } = await supabase.from("coupons")
          .select("discount_type, discount_value, min_order, expires_at")
          .eq("code", couponCode)
          .eq("enabled", true)
          .maybeSingle();
        if (couponError) return json({ error: "Unable to validate the coupon." }, 500);
        if (!coupon) return json({ error: "This coupon is not active." }, 400);
        if (coupon.expires_at && new Date(coupon.expires_at) <= new Date()) {
          return json({ error: "This coupon has expired." }, 400);
        }
        if (subtotal < Number(coupon.min_order)) return json({ error: "The order does not meet this coupon's minimum." }, 400);
        discount = coupon.discount_type === "percent"
          ? Math.round(subtotal * (Number(coupon.discount_value) / 100) * 100) / 100
          : Number(coupon.discount_value);
      }
      const total = Math.max(0, Math.round((subtotal + tax + deliveryFee - discount) * 100) / 100);

      const { data, error } = await supabase
        .from("orders")
        .insert({
          order_code: createOrderCode(),
          customer_name: String(payload.customer_name).trim(),
          mobile: String(payload.mobile).trim(),
          email: payload.email ? String(payload.email).trim() : null,
          address: String(payload.address ?? "").trim(),
          pincode: String(payload.pincode ?? "").trim(),
          instructions: payload.instructions ? String(payload.instructions).trim() : null,
          items: normalizedItems,
          subtotal,
          tax,
          delivery_fee: deliveryFee,
          discount,
          coupon_code: couponCode,
          total,
          payment_method: payload.payment_method === "upi" ? "upi" : "cod",
          payment_status: "pending",
          fulfillment_type: fulfillment,
          table_number: fulfillment === "dine_in" ? tableNumber : null,
          status: "pending",
        })
        .select()
        .single();
      if (error) return json({ error: "Failed to create order." }, 500);
      return json({ order: data }, 201);
    }

    // ---------- POST /orders-api/contact ----------
    if (req.method === "POST" && path === "contact") {
      const payload = await req.json().catch(() => null);
      const name = typeof payload?.name === "string" ? payload.name.trim() : "";
      const email = typeof payload?.email === "string" ? payload.email.trim() : "";
      const phone = typeof payload?.phone === "string" ? payload.phone.trim() : "";
      const message = typeof payload?.message === "string" ? payload.message.trim() : "";
      if (!name || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        || email.length > 254 || phone.length > 30 || message.length < 5 || message.length > 5000) {
        return json({ error: "Enter a valid name, email and message (up to 5,000 characters)." }, 400);
      }

      const apiKey = Deno.env.get("RESEND_API_KEY");
      const recipient = Deno.env.get("CONTACT_EMAIL");
      const sender = Deno.env.get("RESEND_FROM_EMAIL");
      if (!apiKey || !recipient || !sender) {
        return json({ error: "Email delivery is not configured. Set RESEND_API_KEY, CONTACT_EMAIL and RESEND_FROM_EMAIL." }, 503);
      }

      const emailResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: sender,
          to: [recipient],
          reply_to: email,
          subject: `Website contact from ${name}`,
          text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || "Not provided"}\n\n${message}`,
          html: `<p><strong>Name:</strong> ${escapeHtml(name)}</p><p><strong>Email:</strong> ${escapeHtml(email)}</p><p><strong>Phone:</strong> ${escapeHtml(phone || "Not provided")}</p><p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>`,
        }),
      });
      if (!emailResponse.ok) {
        const detail = await emailResponse.text();
        console.error("Email provider rejected the contact message", detail);
        return json({ error: "The email provider could not deliver your message. Please try again later." }, 502);
      }
      return json({ sent: true }, 202);
    }

    // ---------- Admin routes require the admin key ----------
    const adminKey = req.headers.get("X-Admin-Key");
    const isAdmin = !!expectedKey && adminKey === expectedKey;

    // ---------- POST /orders-api/admin/login ----------
    if (req.method === "POST" && path === "admin/login") {
      const { key } = await req.json().catch(() => ({ key: "" }));
      if (!expectedKey) return json({ error: "Admin access is not configured yet." }, 503);
      if (key !== expectedKey) return json({ error: "Incorrect admin key." }, 401);
      return json({ ok: true });
    }

    if (path === "admin" || path.startsWith("admin/")) {
      if (!isAdmin) return json({ error: "Unauthorized" }, 401);

      // ---------- GET /orders-api/admin/orders ----------
      if (req.method === "GET" && path === "admin/orders") {
        const { data, error } = await supabase
          .from("orders")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(200);
        if (error) return json({ error: "Failed to load orders." }, 500);
        return json({ orders: data });
      }

      // ---------- GET /orders-api/admin/orders/:code ----------
      if (req.method === "GET" && path.startsWith("admin/orders/")) {
        const code = decodeURIComponent(path.split("/")[2] ?? "").trim().toUpperCase();
        const { data, error } = await supabase.from("orders").select("*").eq("order_code", code).maybeSingle();
        if (error) return json({ error: "Failed to load order." }, 500);
        if (!data) return json({ error: "Order not found." }, 404);
        return json({ order: data });
      }

      // ---------- PUT /orders-api/admin/orders/:code ----------
      if (req.method === "PUT" && path.startsWith("admin/orders/")) {
        const code = decodeURIComponent(path.split("/")[2] ?? "").trim().toUpperCase();
        const { status } = await req.json().catch(() => ({ status: "" }));
        if (!STATUS_FLOW.includes(status)) return json({ error: "Invalid status." }, 400);
        const { data, error } = await supabase
          .from("orders")
          .update({ status })
          .eq("order_code", code)
          .select()
          .maybeSingle();
        if (error) return json({ error: "Failed to update order." }, 500);
        if (!data) return json({ error: "Order not found." }, 404);
        return json({ order: data });
      }

      // ---------- GET /orders-api/admin/stats ----------
      if (req.method === "GET" && path === "admin/stats") {
        const { data, error } = await supabase
          .from("orders")
          .select("total, status, created_at, items");
        if (error) return json({ error: "Failed to load stats." }, 500);
        const orders = data ?? [];
        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
        let daily = 0, monthly = 0, lifetime = 0;
        const productCounts: Record<string, { name: string; count: number }> = {};
        for (const o of orders) {
          const t = Number(o.total) || 0;
          const created = new Date(o.created_at).getTime();
          if (created >= startOfDay) daily += t;
          if (created >= startOfMonth) monthly += t;
          lifetime += t;
          for (const it of Array.isArray(o.items) ? o.items : []) {
            const name = it?.name ?? "Unknown";
            productCounts[it?.id ?? name] = {
              name,
              count: (productCounts[it?.id ?? name]?.count ?? 0) + (Number(it?.qty) || 0),
            };
          }
        }
        const bestSelling = Object.values(productCounts)
          .sort((a, b) => b.count - a.count)
          .slice(0, 8);
        return json({
          daily,
          monthly,
          lifetime,
          orderCount: orders.length,
          byStatus: orders.reduce((acc: Record<string, number>, o) => {
            acc[o.status] = (acc[o.status] ?? 0) + 1;
            return acc;
          }, {}),
          bestSelling,
        });
      }

      // ---------- Admin product, coupon and offer management ----------
      if (path === "admin/products" && req.method === "GET") {
        const { data, error } = await supabase.from("products").select("*").order("name");
        if (error) return json({ error: "Failed to load products." }, 500);
        return json({ products: data ?? [] });
      }

      if (path === "admin/products" && req.method === "POST") {
        const payload = await req.json().catch(() => null);
        if (!payload || !isValidProduct(payload)) return json({ error: "Product details are incomplete or invalid." }, 400);
        const id = typeof payload.id === "string" && payload.id.trim()
          ? payload.id.trim().toLowerCase()
          : payload.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        const values = await productValues(supabase, payload, id);
        if (values instanceof Response) return values;
        const { data, error } = await supabase.from("products").insert(values).select().single();
        if (error) return json({ error: "Failed to add product. Check that the category exists." }, 400);
        return json({ product: data }, 201);
      }

      if (path.startsWith("admin/products/") && req.method === "PUT") {
        const id = decodeURIComponent(path.split("/")[2] ?? "");
        const payload = await req.json().catch(() => null);
        if (!payload || !isValidProduct(payload)) return json({ error: "Product details are incomplete or invalid." }, 400);
        const values = await productValues(supabase, payload, id);
        if (values instanceof Response) return values;
        const { data, error } = await supabase.from("products").update(values).eq("id", id).select().maybeSingle();
        if (error) return json({ error: "Failed to update product." }, 400);
        if (!data) return json({ error: "Product not found." }, 404);
        return json({ product: data });
      }

      if (path.startsWith("admin/products/") && req.method === "DELETE") {
        const id = decodeURIComponent(path.split("/")[2] ?? "");
        const { error } = await supabase.from("products").delete().eq("id", id);
        if (error) return json({ error: "Failed to delete product." }, 400);
        return json({ deleted: true });
      }

      if (path === "admin/coupons" && req.method === "GET") {
        const { data, error } = await supabase.from("coupons").select("*").order("code");
        if (error) return json({ error: "Failed to load coupons." }, 500);
        return json({ coupons: data ?? [] });
      }

      if (path === "admin/coupons" && req.method === "POST") {
        const payload = await req.json().catch(() => null);
        const code = typeof payload?.code === "string" ? payload.code.trim().toUpperCase() : "";
        const value = Number(payload?.discount_value);
        if (!/^[A-Z0-9_-]{3,30}$/.test(code) || !["percent", "flat"].includes(payload?.discount_type)
          || !Number.isFinite(value) || value <= 0 || (payload?.discount_type === "percent" && value > 100)
          || typeof payload?.label !== "string" || !payload.label.trim()) {
          return json({ error: "Coupon details are invalid." }, 400);
        }
        const { data, error } = await supabase.from("coupons").upsert({
          code,
          discount_type: payload.discount_type,
          discount_value: value,
          min_order: Math.max(0, Number(payload.min_order) || 0),
          label: payload.label.trim(),
          expires_at: payload.expires_at || null,
          enabled: payload.enabled !== false,
          updated_at: new Date().toISOString(),
        }).select().single();
        if (error) return json({ error: "Failed to save coupon." }, 400);
        return json({ coupon: data });
      }

      if (path.startsWith("admin/coupons/") && req.method === "PUT") {
        const code = decodeURIComponent(path.split("/")[2] ?? "").toUpperCase();
        const payload = await req.json().catch(() => null);
        if (typeof payload?.enabled !== "boolean") return json({ error: "An enabled state is required." }, 400);
        const { data, error } = await supabase.from("coupons").update({
          enabled: payload.enabled,
          updated_at: new Date().toISOString(),
        }).eq("code", code).select().maybeSingle();
        if (error) return json({ error: "Failed to update coupon." }, 400);
        if (!data) return json({ error: "Coupon not found." }, 404);
        return json({ coupon: data });
      }

      if (path === "admin/offers" && req.method === "GET") {
        const { data, error } = await supabase.from("offers").select("*").order("updated_at", { ascending: false });
        if (error) return json({ error: "Failed to load offers." }, 500);
        return json({ offers: data ?? [] });
      }

      if (path === "admin/offers" && req.method === "POST") {
        const payload = await req.json().catch(() => null);
        const title = typeof payload?.title === "string" ? payload.title.trim() : "";
        let bannerUrl = typeof payload?.banner_url === "string" ? payload.banner_url.trim() : "";
        if (!title || !bannerUrl) return json({ error: "Offer title and banner image are required." }, 400);
        if (bannerUrl.startsWith("data:")) {
          const uploaded = await uploadMedia(supabase, bannerUrl, "offers");
          if (uploaded instanceof Response) return uploaded;
          bannerUrl = uploaded;
        }
        const { data, error } = await supabase.from("offers").insert({
          title,
          description: typeof payload.description === "string" ? payload.description.trim() : "",
          banner_url: bannerUrl,
          enabled: payload.enabled !== false,
          starts_at: payload.starts_at || null,
          ends_at: payload.ends_at || null,
        }).select().single();
        if (error) return json({ error: "Failed to create offer." }, 400);
        return json({ offer: data }, 201);
      }

      if (path.startsWith("admin/offers/") && req.method === "PUT") {
        const id = decodeURIComponent(path.split("/")[2] ?? "");
        const payload = await req.json().catch(() => null);
        const update: Record<string, unknown> = {};
        if (typeof payload?.enabled === "boolean") update.enabled = payload.enabled;
        if (typeof payload?.title === "string" && payload.title.trim()) update.title = payload.title.trim();
        if (typeof payload?.description === "string") update.description = payload.description.trim();
        if (typeof payload?.banner_url === "string" && payload.banner_url.trim()) {
          let bannerUrl = payload.banner_url.trim();
          if (bannerUrl.startsWith("data:")) {
            const uploaded = await uploadMedia(supabase, bannerUrl, "offers");
            if (uploaded instanceof Response) return uploaded;
            bannerUrl = uploaded;
          }
          update.banner_url = bannerUrl;
        }
        if (!Object.keys(update).length) return json({ error: "No offer changes were provided." }, 400);
        const { data, error } = await supabase.from("offers").update({
          ...update,
          updated_at: new Date().toISOString(),
        }).eq("id", id).select().maybeSingle();
        if (error) return json({ error: "Failed to update offer." }, 400);
        if (!data) return json({ error: "Offer not found." }, 404);
        return json({ offer: data });
      }
    }

    return json({ error: "Not found" }, 404);
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : "Unexpected error" }, 500);
  }
});

async function uploadMedia(supabase: ReturnType<typeof createClient>, dataUrl: string, folder: string) {
  const match = dataUrl.match(/^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return json({ error: "Upload a PNG, JPEG, WebP or GIF image." }, 400);
  const contentType = match[1];
  const bytes = Uint8Array.from(atob(match[2]), (char) => char.charCodeAt(0));
  if (bytes.length > 5 * 1024 * 1024) return json({ error: "Images must be 5 MB or smaller." }, 400);
  const extension = contentType.split("/")[1].replace("jpeg", "jpg");
  const path = `${folder}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from("parsani-media").upload(path, bytes, {
    contentType,
    upsert: false,
  });
  if (error) return json({ error: "Could not upload the image. Verify the media bucket migration has been applied." }, 500);
  return supabase.storage.from("parsani-media").getPublicUrl(path).data.publicUrl;
}

async function productValues(
  supabase: ReturnType<typeof createClient>,
  payload: Record<string, unknown>,
  id: string,
) {
  let image = String(payload.image);
  if (image.startsWith("data:")) {
    const uploaded = await uploadMedia(supabase, image, "products");
    if (uploaded instanceof Response) return uploaded;
    image = uploaded;
  }
  return {
    id,
    name: String(payload.name).trim(),
    category: String(payload.category),
    price: Number(payload.price),
    original_price: payload.original_price === "" || payload.original_price == null ? null : Number(payload.original_price),
    description: String(payload.description).trim(),
    image,
    vegetarian: true,
    bestseller: payload.bestseller === true,
    new_arrival: payload.new_arrival === true,
    spicy: payload.spicy === true,
    suggested: payload.suggested === true,
    sizes: Array.isArray(payload.sizes) ? payload.sizes : null,
    in_stock: payload.in_stock !== false,
  };
}
