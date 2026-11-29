import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { Brand } from '@/components/layout/Brand';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { Icon } from '@/components/ui/Icon';
import { reveal } from '@/components/ui/reveal';
import { decideAuthorization } from '@/features/oauth/actions';
import { getCurrentUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Allow access' };

type SearchParams = Promise<{ authorization_id?: string; failed?: string }>;

/**
 * "Allow Claude to use your Career Hub?" Supabase sends the browser here during an
 * OAuth sign-in (docs/MCP.md, slice 3). The proxy makes sure the user is signed in first.
 */
export default function ConsentPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="center-page" id="main">
      <div {...reveal(0, 'card auth-card')}>
        <div className="spread align-start">
          <Brand href="/dashboard" />
          <ThemeToggle />
        </div>
        <Suspense fallback={<div className="skeleton h" />}>
          <Consent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function Consent({ searchParams }: { searchParams: SearchParams }) {
  const { authorization_id: authorizationId, failed } = await searchParams;
  if (!authorizationId) return <Problem>This page needs a sign-in request from an app.</Problem>;

  const user = await getCurrentUser();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.oauth.getAuthorizationDetails(authorizationId);

  if (error || !data) {
    return (
      <Problem>This request has expired or was already used. Start again from Claude.</Problem>
    );
  }
  // Already approved before: Supabase says to go straight back to the app.
  if (!('authorization_id' in data)) redirect(data.redirect_url);

  return (
    <div className="stack gap-md">
      <div>
        <p className="eyebrow">Connect an app</p>
        <h1 className="h-md">Allow {data.client.name}?</h1>
        <p className="sub">
          It will use your Career Hub account <strong>{user.email}</strong>.
        </p>
      </div>

      <ul className="consent-list">
        <li>
          <Icon name="check" /> Read your tracks, syllabus progress, mistakes and mock weak areas
        </li>
        <li>
          <Icon name="note" /> Save notes and practice questions, as drafts for you to review
        </li>
        <li>
          <Icon name="lock" /> Career Hub gives it no tools to delete anything or change your other
          data
        </li>
      </ul>

      {failed && (
        <p className="form-error" role="alert">
          That didn&apos;t go through. Try again.
        </p>
      )}

      {/* A plain form: the buttons work even before the page's JavaScript loads. */}
      <form action={decideAuthorization} className="row gap-sm">
        <input type="hidden" name="authorization_id" value={data.authorization_id} />
        <button className="primary" type="submit" name="decision" value="approve">
          Allow
        </button>
        <button type="submit" name="decision" value="deny">
          Deny
        </button>
      </form>
      <p className="small muted m-0">To stop it later, remove the connection in that app.</p>
    </div>
  );
}

function Problem({ children }: { children: React.ReactNode }) {
  return (
    <div className="stack gap-md">
      <h1 className="h-md">Can&apos;t connect</h1>
      <p className="sub m-0">{children}</p>
    </div>
  );
}
