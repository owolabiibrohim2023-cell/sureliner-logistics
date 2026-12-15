import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MailCheck, CheckCircle2, RefreshCw, ArrowRight } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { Button, LinkButton } from '@/components/common/Button';
import { useAuth } from '@/context/AuthContext';
import { markEmailVerified, resendVerificationEmail } from '@/services/authService';

export function VerifyEmailPage() {
  const { user, isDemoMode, emailVerified, refresh } = useAuth();
  const navigate = useNavigate();
  const [working, setWorking] = useState(false);
  const [resent, setResent] = useState(false);
  const [verifiedLocal, setVerifiedLocal] = useState(false);

  const isVerified = emailVerified || verifiedLocal;

  const handleSimulateVerify = async () => {
    if (!user) return;
    setWorking(true);
    try {
      await markEmailVerified(user.uid);
      await refresh();
      setVerifiedLocal(true);
    } finally {
      setWorking(false);
    }
  };

  const handleResend = async () => {
    setWorking(true);
    try {
      await resendVerificationEmail();
      setResent(true);
      window.setTimeout(() => setResent(false), 4000);
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="page-enter min-h-[calc(100vh-78px)] bg-surface">
      <div className="container-page py-10 sm:py-14">
        <div className="mx-auto max-w-lg">
          <div className="mb-8">
            <Logo variant="dark" />
          </div>
          <div className="rounded-2xl border border-line bg-white p-6 sm:p-8 shadow-sm text-center">
            <div className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${isVerified ? 'bg-emerald-100 text-emerald-600' : 'bg-gold/10 text-gold-dark'}`}>
              {isVerified ? <CheckCircle2 className="h-7 w-7" /> : <MailCheck className="h-7 w-7" />}
            </div>

            {!isVerified ? (
              <>
                <p className="mt-6 text-xs font-semibold tracking-[0.18em] uppercase text-gold">Email Verification</p>
                <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink">Verify your email</h1>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {isDemoMode
                    ? 'Your account was created in demo mode. In production, a verification email would be sent to your inbox.'
                    : `We've sent a verification link to ${user?.email || 'your email address'}. Click the link in the email to verify your account.`}
                </p>

                {user?.email && (
                  <div className="mt-5 rounded-xl bg-surface px-4 py-3 text-sm text-ink">
                    {user.email}
                  </div>
                )}

                <div className="mt-8 space-y-3">
                  {isDemoMode && (
                    <Button onClick={handleSimulateVerify} loading={working} fullWidth icon={<CheckCircle2 className="h-4 w-4" />}>
                      {working ? 'Verifying...' : 'Simulate Email Verification (Demo)'}
                    </Button>
                  )}

                  <Button variant="outline" onClick={handleResend} loading={working && !isDemoMode} fullWidth icon={<RefreshCw className="h-4 w-4" />}>
                    {resent ? 'Verification email sent' : 'Resend verification email'}
                  </Button>

                  <LinkButton to="/dashboard" variant="ghost" fullWidth iconRight={<ArrowRight className="h-4 w-4" />}>
                    Continue to dashboard
                  </LinkButton>
                </div>

                {isDemoMode && (
                  <p className="mt-5 text-xs text-muted">
                    Demo mode: no real email is sent. Use the button above to simulate verification.
                  </p>
                )}
              </>
            ) : (
              <>
                <p className="mt-6 text-xs font-semibold tracking-[0.18em] uppercase text-emerald-600">Verified</p>
                <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink">Email verified</h1>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Your email has been verified successfully. You can now use all features of your Sureliner account.
                </p>
                <div className="mt-8 space-y-3">
                  <Button onClick={() => navigate('/dashboard')} fullWidth iconRight={<ArrowRight className="h-4 w-4" />}>
                    Go to Dashboard
                  </Button>
                  <LinkButton to="/" variant="outline" fullWidth>
                    Back to Home
                  </LinkButton>
                </div>
              </>
            )}
          </div>

          {!user && (
            <p className="mt-6 text-center text-sm text-muted">
              <Link to="/login" className="font-semibold text-navy hover:text-gold-dark">Sign in</Link> to verify your account.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
