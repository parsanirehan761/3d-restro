# Supabase setup

The site keeps its existing menu and cart preview available without a backend, but order confirmation, live catalog updates, authentication, admin actions, and contact email delivery require the Supabase project to be configured.

## Frontend

Create a local `.env` file with the public project values:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

Restart the Vite server after changing `.env`. Never put the service-role key or email-provider API key in this file.

## Database and Edge Function

Link the Supabase CLI to the existing project, apply migrations, and deploy the API:

```powershell
supabase link --project-ref YOUR_PROJECT_ID
supabase db push
supabase functions deploy orders-api
```

Set a new admin secret and Resend delivery values in Supabase Functions secrets:

```powershell
supabase secrets set ADMIN_KEY=YOUR_PRIVATE_ADMIN_KEY
supabase secrets set RESEND_API_KEY=YOUR_RESEND_API_KEY CONTACT_EMAIL=YOUR_INBOX RESEND_FROM_EMAIL=YOUR_VERIFIED_SENDER
```

The migration removes the repository's old example admin passphrase. Set `ADMIN_KEY` before using `/admin` or `/waiter`. The Resend sender must be verified with Resend. If these email secrets are missing, the contact form reports an error instead of indicating that a message was sent.

## Authentication

Enable the desired email sign-up provider in Supabase Auth. Add the deployed site's `/account` URL and the local development `/account?mode=reset` URL to the Auth redirect allow-list so password-reset links return to this app.

The checkout currently records payment as pending for payment at the restaurant or on delivery. No online payment provider is configured in this project.
