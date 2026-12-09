import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, LogOut, UserRound } from 'lucide-react';
import { supabase } from '@/lib/supabase';

type Mode = 'login' | 'register' | 'forgot' | 'reset';

export default function AccountPage() {
  const [params, setParams] = useSearchParams();
  const requestedMode = params.get('mode') === 'reset' ? 'reset' : 'login';
  const [mode, setMode] = useState<Mode>(requestedMode);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => setUserEmail(data.session?.user.email ?? null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user.email ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const changeMode = (next: Mode) => {
    setMode(next);
    setMessage('');
    setError('');
    setParams(next === 'reset' ? { mode: 'reset' } : {});
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');
    setError('');
    if (!supabase) {
      setError('Account features are unavailable until Supabase URL and anon key are configured.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'register') {
        const { error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: name.trim() } },
        });
        if (authError) throw authError;
        setMessage('Registration submitted. Check your email to confirm your account.');
      } else if (mode === 'login') {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (authError) throw authError;
        setMessage('You are signed in.');
      } else if (mode === 'forgot') {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/account?mode=reset`,
        });
        if (authError) throw authError;
        setMessage('If an account exists for that email, a password-reset link has been sent.');
      } else {
        const { error: authError } = await supabase.auth.updateUser({ password });
        if (authError) throw authError;
        changeMode('login');
        setMessage('Your password has been updated. You can now sign in with it.');
      }
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : 'Account request failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen pb-20 pt-28">
      <div className="container-x max-w-xl">
        <div className="glass-panel overflow-hidden">
          <div className="grid-bg border-b border-line px-6 py-8 text-center sm:px-10">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-lime-neon/10 text-lime-neon">
              <UserRound size={25} />
            </div>
            <p className="eyebrow mt-4">PARSANI FAST FOOD</p>
            <h1 className="heading-xl mt-2 text-3xl">
              {mode === 'register' ? 'CREATE ACCOUNT' : mode === 'forgot' ? 'RESET PASSWORD' : mode === 'reset' ? 'SET NEW PASSWORD' : 'WELCOME BACK'}
            </h1>
            <p className="mt-2 text-sm text-mut">
              {mode === 'forgot' ? 'We will email a secure reset link if the account exists.' : 'Sign in or create an account to manage your details.'}
            </p>
          </div>

          <div className="p-6 sm:p-10">
            {userEmail && mode === 'login' ? (
              <div className="text-center">
                <p className="text-sm text-mut">Signed in as</p>
                <p className="mt-1 font-semibold">{userEmail}</p>
                <button
                  type="button"
                  onClick={() => void supabase?.auth.signOut()}
                  className="btn-ghost mt-6"
                >
                  <LogOut size={15} /> Sign out
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                {mode === 'register' && (
                  <label className="block text-xs text-mut">Your name
                    <input required value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" className="mt-1.5 w-full rounded-xl border border-line bg-ink px-4 py-3 text-sm text-white focus:border-lime-neon focus:outline-none" />
                  </label>
                )}
                {mode !== 'reset' && (
                  <label className="block text-xs text-mut">Email address
                    <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 w-full rounded-xl border border-line bg-ink px-4 py-3 text-sm text-white focus:border-lime-neon focus:outline-none" />
                  </label>
                )}
                {(mode === 'register' || mode === 'login' || mode === 'reset') && (
                  <label className="block text-xs text-mut">{mode === 'reset' ? 'New password' : 'Password'}
                    <span className="relative mt-1.5 block">
                      <input required minLength={8} type={showPassword ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-line bg-ink px-4 py-3 pr-12 text-sm text-white focus:border-lime-neon focus:outline-none" />
                      <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-4 top-1/2 -translate-y-1/2 text-mut hover:text-white">
                        {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </span>
                  </label>
                )}
                {error && <p role="alert" className="rounded-lg bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
                {message && <p role="status" className="rounded-lg bg-lime-neon/10 p-3 text-sm text-lime-neon">{message}</p>}
                <button type="submit" disabled={busy} className="btn-neon w-full">
                  <KeyRound size={15} />
                  {busy ? 'Please wait…' : mode === 'register' ? 'Create account' : mode === 'forgot' ? 'Send reset link' : mode === 'reset' ? 'Update password' : 'Sign in'}
                </button>
                <div className="flex flex-wrap justify-between gap-3 pt-1 text-xs">
                  {mode === 'login' && <>
                    <button type="button" onClick={() => changeMode('forgot')} className="text-mut hover:text-lime-neon">Forgot password?</button>
                    <button type="button" onClick={() => changeMode('register')} className="text-lime-neon">Create account</button>
                  </>}
                  {mode === 'register' && <button type="button" onClick={() => changeMode('login')} className="text-lime-neon">Already have an account? Sign in</button>}
                  {(mode === 'forgot' || mode === 'reset') && <button type="button" onClick={() => changeMode('login')} className="text-lime-neon">Back to sign in</button>}
                </div>
              </form>
            )}
          </div>
        </div>
        {!supabase && <p className="mt-4 text-center text-xs text-mut">Set the VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY environment variables to enable authentication.</p>}
      </div>
    </div>
  );
}
