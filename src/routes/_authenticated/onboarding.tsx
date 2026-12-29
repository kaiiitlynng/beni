import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useSuspenseQuery, useQueryClient } from '@tanstack/react-query';
import { SetupFlow, type SetupPatch } from '@/components/beni/setup-flow';
import { Upload } from '@/components/beni/upload';
import { supabase } from '@/integrations/supabase/client';
import { hubQuery } from '@/lib/hub-query';
import { editableProfileUpdate } from '@/lib/profile-updates';
import { pageHead } from '@/lib/beni';

export const Route = createFileRoute('/_authenticated/onboarding')({
  head: () => pageHead('Set up Beni', 'Add your mobile number, insurance and care interests, then send Beni your first text from iPhone Messages.'),
  loader: ({ context }) => context.queryClient.ensureQueryData(hubQuery),
  component: Onboarding,
});

function Onboarding() {
  const { data } = useSuspenseQuery(hubQuery);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const profile = data.profile;
  async function save(patch: SetupPatch) {
    const { error } = await supabase.from('profiles').update(editableProfileUpdate(patch)).eq('id', profile?.id ?? '');
    if (error) return 'Your answers could not be saved. Check your connection and try again.';
    await qc.invalidateQueries({ queryKey: ['beni-hub'] });
    return null;
  }
  return <SetupFlow
    initial={{ first_name: profile?.first_name ?? '', phone: profile?.phone ?? '', current_city: profile?.current_city ?? '', interests: profile?.interests ?? [], sms_consent: Boolean(profile?.sms_consent) }}
    complete={Boolean(profile?.onboarding_complete)}
    beniNumber={data.beniNumber}
    hasPlan={data.plans.length > 0}
    textReceived={data.messages.some(message => message.direction === 'incoming' && message.channel !== 'demo')}
    upload={<Upload />}
    onSave={save}
    onDone={() => void navigate({ to: '/dashboard' })}
    onClose={() => void navigate({ to: '/' })}
  />;
}
