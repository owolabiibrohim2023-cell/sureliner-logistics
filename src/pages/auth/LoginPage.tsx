import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, LogIn, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { useAuth } from '@/context/AuthContext';
import { getDemoCredentials } from '@/services/authService';

const schema = z.object({
  email: z.string().email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

type FormValues = z.infer<typeof schema>;

export function LoginPage() {
  const { login, isDemoMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as any)?.from || null;

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: FormValues) => {
    setServerError('');
    setSubmitting(true);
    try {
      const user = await login(data.email, data.password);
      const destination = from || (user.role === 'admin' ? '/admin' : '/dashboard');
      navigate(destination, { replace: true });
    } catch (err: any) {
      setServerError(err?.message || 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (type: 'customer' | 'admin') => {
    const creds = getDemoCredentials();
    setValue('email', creds[type].email);
    setValue('password', creds[type].password);
    setServerError('');
  };

  return (
    <div className="page-enter min-h-[calc(100vh-78px)] bg-surface">
      <div className="container-page py-10 sm:py-14">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-line bg-white shadow-sm lg:grid-cols-2">
          {/* Left */}
          <div className="relative hidden bg-navy p-10 text-white lg:flex lg:flex-col lg:justify-between">
            <div className="hero-pattern absolute inset-0" />
            <div className="absolute top-0 right-0 h-64 w-64 translate-x-1/3 -translate-y-1/3 rounded-full bg-gold/15 blur-3xl" />
            <div className="relative">
              <Logo variant="light" />
              <p className="mt-10 text-xs font-semibold tracking-[0.2em] uppercase text-gold">Customer Portal</p>
              <h1 className="mt-4 text-4xl font-extrabold tracking-tight leading-tight">
                Welcome back.
              </h1>
              <p className="mt-4 max-w-sm text-base leading-relaxed text-white/72">
                Sign in to book shipments, track deliveries, and manage your payments from one place.
              </p>
            </div>
            <div className="relative space-y-4">
              {['Track your shipments in real time', 'View bookings and payment history', 'Manage your profile and settings'].map((item) => (
                <div key={item} className="flex items-center gap-3 text-sm text-white/75">
                  <ShieldCheck className="h-4 w-4 text-gold" />
                  {item}
                </div>
              ))}
            </div>
          </div>

          {/* Right */}
          <div className="p-6 sm:p-10 lg:p-12">
            <div className="lg:hidden mb-8">
              <Logo variant="dark" />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Sign In</p>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-ink">Log in to your account</h2>
              <p className="mt-2 text-sm text-muted">
                Don't have an account?{' '}
                <Link to="/register" className="font-semibold text-navy hover:text-gold-dark">Create one</Link>
              </p>
            </div>

            {serverError && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
              <Input
                label="Email address"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                {...register('email')}
                error={errors.email?.message}
              />
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-4">
                  <label htmlFor="password" className="block text-sm font-medium text-ink">Password</label>
                  <Link to="/forgot-password" className="text-xs font-semibold text-navy hover:text-gold-dark">Forgot password?</Link>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    {...register('password')}
                    className="h-11 w-full rounded-lg border border-line bg-white px-3.5 pr-11 text-sm text-ink placeholder:text-slate-400 focus:border-gold focus:ring-2 focus:ring-gold/20 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password?.message && <p className="mt-1.5 text-xs text-red-600">{errors.password.message}</p>}
              </div>

              <Button type="submit" loading={submitting} fullWidth icon={<LogIn className="h-4 w-4" />}>
                {submitting ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>

            {isDemoMode && (
              <div className="mt-8 rounded-2xl border border-gold/20 bg-gold-50 p-5">
                <p className="text-sm font-semibold text-ink">Demo accounts</p>
                <p className="mt-1 text-xs text-muted">Use these credentials to explore the platform (demo mode only).</p>
                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => fillDemo('customer')}
                    className="rounded-lg border border-line bg-white px-4 py-2.5 text-left text-xs hover:border-gold/40"
                  >
                    <span className="block font-semibold text-ink">Customer</span>
                    <span className="text-muted">customer@sureliner.demo / demo1234</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo('admin')}
                    className="rounded-lg border border-line bg-white px-4 py-2.5 text-left text-xs hover:border-gold/40"
                  >
                    <span className="block font-semibold text-ink">Admin</span>
                    <span className="text-muted">admin@sureliner.demo / admin1234</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
