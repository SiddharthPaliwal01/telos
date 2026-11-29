import type { Metadata } from 'next';
import { Brand } from '@/components/layout/Brand';
import { Icon } from '@/components/ui/Icon';
import { reveal } from '@/components/ui/reveal';

export const metadata: Metadata = { title: 'Set up' };

const ENV_EXAMPLE = `NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
ALLOWED_EMAILS=you@example.com`;

/** Shown (by the proxy) until the Supabase settings are in `.env.local`. */
export default function SetupPage() {
  return (
    <main className="center-page" id="main">
      <div {...reveal(0, 'card wizard')}>
        <Brand href="/setup" />
        <p className="eyebrow">One-time setup · about 5 minutes</p>
        <h1>Connect your database</h1>
        <p className="sub">
          Career Hub stores your profile, tracks and progress in a free Supabase project. Do this
          once, then restart the app.
        </p>

        <ol className="setup-steps mt-lg">
          <li>
            <strong>Create a free Supabase project</strong> at{' '}
            <a href="https://supabase.com/dashboard" target="_blank" rel="noopener">
              supabase.com/dashboard
            </a>
            . Pick the <em>Mumbai (ap-south-1)</em> region so your data stays close.
          </li>
          <li>
            <strong>Create the tables.</strong> In your project open <em>SQL Editor → New query</em>{' '}
            and run each file in <code>supabase/migrations/</code> in order, then{' '}
            <code>supabase/seed.sql</code>.
          </li>
          <li>
            <strong>Copy your keys</strong> from <em>Project Settings → API Keys</em> into a new
            file <code>.env.local</code>:<pre>{ENV_EXAMPLE}</pre>
            <span className="small muted">
              The publishable key is safe in the browser. Never put the secret or service-role key
              in this file. <code>ALLOWED_EMAILS</code> keeps sign-in to you only.
            </span>
          </li>
          <li>
            <strong>Allow the sign-in link.</strong> In <em>Authentication → URL Configuration</em>,
            add <code>http://localhost:3000/auth/callback</code> to <em>Redirect URLs</em>.
          </li>
          <li>
            <strong>Restart</strong> <code>npm run dev</code> and reload this page. You&apos;ll go
            to sign-in and then onboarding.
          </li>
        </ol>

        <p className="privacy mt-lg">
          <Icon name="lock" />
          <span>
            Only you can see your data: every personal table is protected by row-level security.
          </span>
        </p>
      </div>
    </main>
  );
}
