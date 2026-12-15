import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { requestPasswordReset } from '@/services/authService';
import { useAuth } from '@/context/AuthContext';

const schema = z.object({
  email: z.string().email('Enter a valid email address.'),
});

type FormValues = z.infer<typeof schema>;

export function ForgotPasswordPage() {
  const { isDemoMode } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [demoToken, setDemoToken] = useState<string | null>(null);
  const [serverError, setServerError] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormValues) => {
    setSubmitting(true);
    setServerError('');
    try {
      const res = await requestPasswordReset(data.email);
      setSubmittedEmail(data.email);
      setDemoToken(res.demoToken || null);
      setSubmitted(true);
    } catch (err: any) {
      setServerError(err?.message || 'Unable to process request. Please try again.');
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
            {!submitted ? (
              <>
                <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Password Reset</p>
                <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink">Forgot your password?</h1>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Enter the email address you used to create your account and we'll send you a reset link.
                </p>

                {serverError && (
                  <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{serverError}</div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
                  <Input label="Email address" type="email" placeholder="you@example.com" autoComplete="email" {...register('email')} error={errors.email?.message} />
                  <Button type="submit" loading={submitting} fullWidth icon={<Mail className="h-4 w-4" />}>
                    {submitting ? 'Sending...' : 'Send Reset Link'}
                  </Button>
                </form>
              </>
            ) : (
              <div className="text-center py-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h2 className="mt-5 text-xl font-bold text-ink">Check your email</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {isDemoMode
                    ? `If an account exists for ${submittedEmail}, a reset link has been generated (demo mode).`
                    : `If an account exists for ${submittedEmail}, we've sent a password reset link.`}
                </p>

                {isDemoMode && demoToken && (
                  <div className="mt-6 rounded-xl border border-gold/20 bg-gold-50 p-4 text-left">
                    <p className="text-xs font-semibold text-ink">Demo reset link</p>
                    <p className="mt-1 text-xs text-muted">Firebase is not configured, so no email was sent. Use this link to reset your password:</p>
                    <Link
                      to={`/reset-password?token=${encodeURIComponent(demoToken)}`}
                      className="mt-3 inline-flex text-sm font-semibold text-navy underline decoration-slate-300 underline-offset-2 hover:text-gold-dark break-all"
                    >
                      Open reset password page
                    </Link>
                  </div>
                )}

                {isDemoMode && !demoToken && (
                  <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left">
                    <p className="text-xs text-muted">No demo account was found for that email address. You can still <Link to="/register" className="font-medium text-navy underline">create an account</Link>.</p>
                  </div>
                )}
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
