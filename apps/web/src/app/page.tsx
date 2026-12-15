import { Landing } from '@/ui/landing/Landing';
import { landingStats } from '@/ui/landing/stats';

/**
 * The front door (the site's root): what Centum is, over a 3D world, with the way in. Its numbers are counted from
 * the real chapters here, while the site is built, so only the numbers reach the page. The learner chooser is at
 * /start/; the installed app opens at /home/ (manifest start_url).
 */
export default async function LandingPage() {
  return <Landing stats={await landingStats()} />;
}
