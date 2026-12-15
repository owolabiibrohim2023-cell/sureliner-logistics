import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { useAuth } from '@/context/AuthContext';

const schema = z
  .object({
    fullName: z.string().min(2, 'Full name is required.'),
    email: z.string().email('Enter a valid email address.'),
    phone: z.string().min(7, 'Enter a valid phone number.'),
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
    agree: z.boolean().refine((v) => v === true, { message: 'You must agree to the terms to continue.' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

type FormValues = z.infer<typeof schema>;

export function RegisterPage() {
  const { register: registerUser, isDemoMode } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: '', email: '', phone: '', password: '', confirmPassword: '', agree: false },
  });

  const onSubmit = async (data: FormValues) => {
    setServerError('');
    setSubmitting(true);
    try {
      await registerUser({
        fullName: data.fullName.trim(),
        email: data.email.trim(),
        phone: data.phone.trim(),
        password: data.password,
      });
      navigate('/verify-email', { replace: true });
    } catch (err: any) {
      setServerError(err?.message || 'Unable to create account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-enter min-h-[calc(100vh-78px)] bg-surface">
      <div className="container-page py-10 sm:py-14">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-line bg-white shadow-sm lg:grid-cols-2">
          {/* Left */}
          <div className="relative hidden bg-navy p-10 text-white lg:flex lg:flex-col lg:justify-between">
            <div className="hero-pattern absolute inset-0" />
            <div className="absolute bottom-0 left-0 h-64 w-64 -translate-x-1/3 translate-y-1/3 rounded-full bg-gold/15 blur-3xl" />
            <div className="relative">
              <Logo variant="light" />
              <p className="mt-10 text-xs font-semibold tracking-[0.2em] uppercase text-gold">Get Started</p>
              <h1 className="mt-4 text-4xl font-extrabold tracking-tight leading-tight">
                Create your account.
              </h1>
              <p className="mt-4 max-w-sm text-base leading-relaxed text-white/72">
                Join Sureliner Logistics to book shipments, track deliveries, and manage everything from your own dashboard.
              </p>
            </div>
            <div className="relative space-y-4 text-sm text-white/75">
              {[
                'Book and manage shipments online',
                'Track packages with your tracking number',
                'View payments and invoices in one place',
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gold/20 text-gold text-[10px]">✓</span>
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
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Create Account</p>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-ink">Sign up for Sureliner</h2>
              <p className="mt-2 text-sm text-muted">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-navy hover:text-gold-dark">Sign in</Link>
              </p>
            </div>

            {isDemoMode && (
              <div className="mt-6 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-800">
                <strong>Demo mode:</strong> Accounts are stored locally in your browser for testing. Connect Firebase to enable real authentication.
              </div>
            )}

            {serverError && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
              <Input label="Full name" placeholder="Your full name" autoComplete="name" {...register('fullName')} error={errors.fullName?.message} />
              <Input label="Email address" type="email" placeholder="you@example.com" autoComplete="email" {...register('email')} error={errors.email?.message} />
              <Input label="Phone number" type="tel" placeholder="0800 000 0000" autoComplete="tel" {...register('phone')} error={errors.phone?.message} />

              <div>
                <label htmlFor="reg-password" className="mb-1.5 block text-sm font-medium text-ink">Password</label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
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

              <Input label="Confirm password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Re-enter your password" {...register('confirmPassword')} error={errors.confirmPassword?.message} />

              <div>
                <label className="flex items-start gap-3 text-sm text-muted">
                  <input type="checkbox" {...register('agree')} className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#F3A72F]" />
                  <span>
                    I agree to the{' '}
                    <Link to="/terms" className="font-medium text-navy hover:text-gold-dark underline decoration-slate-300 underline-offset-2">Terms and Conditions</Link>{' '}
                    and{' '}
                    <Link to="/privacy" className="font-medium text-navy hover:text-gold-dark underline decoration-slate-300 underline-offset-2">Privacy Policy</Link>.
                  </span>
                </label>
                {errors.agree?.message && <p className="mt-1.5 text-xs text-red-600">{errors.agree.message}</p>}
              </div>

              <Button type="submit" loading={submitting} fullWidth icon={<UserPlus className="h-4 w-4" />}>
                {submitting ? 'Creating account...' : 'Create Account'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
