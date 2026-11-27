import type { Metadata } from 'next';
import { SettingsPage } from '@/ui/settings/SettingsPage';

export const metadata: Metadata = { title: 'Me and settings · Centum' };

export default function Page() {
  return <SettingsPage />;
}
