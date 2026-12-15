import type { Metadata } from 'next';
import { ProfileGate } from '@/ui/learners/ProfileGate';

export const metadata: Metadata = { title: 'Start · Centum' };

/** The learner chooser: create a profile, pick one, or restore a backup. With an active profile it goes Home. */
export default function StartPage() {
  return <ProfileGate />;
}
