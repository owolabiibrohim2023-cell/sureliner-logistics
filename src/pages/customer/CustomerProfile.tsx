import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Save, UserRound } from 'lucide-react';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

const schema = z.object({
  fullName: z.string().min(2, 'Full name is required.'),
  phone: z.string().min(7, 'Enter a valid phone number.'),
});

type FormValues = z.infer<typeof schema>;

export function CustomerProfile() {
  const { user, updateProfile, isDemoMode } = useAuth();
  const toast = useToast();
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: user?.fullName || '',
      phone: user?.phone || '',
    },
  });

  const onSubmit = async (data: FormValues) => {
    setSaving(true);
    try {
      await updateProfile({ fullName: data.fullName.trim(), phone: data.phone.trim() });
      toast.success('Profile updated', 'Your profile information has been saved.');
    } catch (err: any) {
      toast.error('Update failed', err?.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Profile</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Your profile</h1>
        <p className="mt-1 text-sm text-muted">Manage your personal information.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-line bg-white p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-lg font-bold text-gold">
                {user?.fullName?.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('') || 'U'}
              </div>
              <div className="min-w-0">
                <p className="truncate text-base font-bold text-ink">{user?.fullName}</p>
                <p className="truncate text-sm text-muted">{user?.email}</p>
              </div>
            </div>
            <div className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted">Role</span>
                <span className="font-medium text-ink capitalize">{user?.role}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted">Account type</span>
                <span className="font-medium text-ink">{isDemoMode ? 'Demo account' : 'Firebase account'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy/5 text-navy">
                <UserRound className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-ink">Personal information</h2>
                <p className="text-sm text-muted">Update your name and phone number.</p>
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
              <Input label="Full name" {...register('fullName')} error={errors.fullName?.message} />
              <Input label="Email address" value={user?.email || ''} disabled hint="Email cannot be changed here." readOnly />
              <Input label="Phone number" {...register('phone')} error={errors.phone?.message} />
              <div className="flex justify-end pt-2">
                <Button type="submit" loading={saving} disabled={!isDirty} icon={<Save className="h-4 w-4" />}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
