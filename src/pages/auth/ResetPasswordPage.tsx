import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, CheckCircle2, ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { Button } from '@/components/common/Button';
import { resetPasswordWithToken } from '@/services/authService';
import { useAuth } from '@/context/AuthContext';

const schema = z
  .object({
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

type FormValues = z.infer<typeof schema>;

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const { isDemoMode } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [done, setDone] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormValues) => {
    if (!token) {
      setServerError('Missing reset token. Please use the reset link from your email.');
      return;
    }
    setSubmitting(true);
    setServerError('');
    try {
      await resetPasswordWithToken(token, data.password);
      setDone(true);
    } catch (err: any) {
      setServerError(err?.message || 'Unable to reset password. The link may have expired.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-enter min-h-[calc(100vh-78px)] bg-surface">
      <div className="container-page py-10 sm:py-14">
        <div className="mx-auto max-w-lg">
          <div className="mb-8">
            <Logo variant="dark" />
          </div>
          <div className="rounded-2xl border border-line bg-white p-6 sm:p-8 shadow-sm">
            {!done ? (
              <>
                <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Set New Password</p>
                <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink">Reset your password</h1>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Choose a new password for your Sureliner account.
                </p>

                {!token && (
                  <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                    No reset token was found. Please request a new reset link from the{' '}
                    <Link to="/forgot-password" className="font-semibold underline">forgot password</Link> page.
                  </div>
                )}

                {!isDemoMode && (
                  <div className="mt-5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
                    When Firebase is configured, password resets are completed through the secure link sent to your email.
                  </div>
                )}

                {serverError && (
                  <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{serverError}</div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
                  <div>
                    <label htmlFor="new-password" className="mb-1.5 block text-sm font-medium text-ink">New password</label>
                    <div className="relative">
                      <input
                        id="new-password"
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

                  <div>
                    <label htmlFor="confirm-password" className="mb-1.5 block text-sm font-medium text-ink">Confirm new password</label>
                    <input
                      id="confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Re-enter your password"
                      {...register('confirmPassword')}
                      className="h-11 w-full rounded-lg border border-line bg-white px-3.5 text-sm text-ink placeholder:text-slate-400 focus:border-gold focus:ring-2 focus:ring-gold/20 focus:outline-none"
                    />
                    {errors.confirmPassword?.message && <p className="mt-1.5 text-xs text-red-600">{errors.confirmPassword.message}</p>}
                  </div>

                  <Button type="submit" loading={submitting} fullWidth>
                    {submitting ? 'Resetting...' : 'Reset Password'}
                  </Button>
                </form>
              </>
            ) : (
              <div className="text-center py-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h2 className="mt-5 text-xl font-bold text-ink">Password updated</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Your password has been reset successfully. You can now sign in with your new password.
                </p>
                <div className="mt-6">
                  <Button onClick={() => navigate('/login')}>Go to Sign In</Button>
                </div>
              </div>
            )}

            <div className="mt-6 border-t border-line pt-5">
              <Link to="/login" className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink">
                <ArrowLeft className="h-4 w-4" />
                Back to sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
