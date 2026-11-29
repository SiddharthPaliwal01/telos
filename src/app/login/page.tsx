import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Brand } from '@/components/layout/Brand';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { reveal } from '@/components/ui/reveal';
import { LoginForm } from '@/features/auth/components/LoginForm';

export const metadata: Metadata = { title: 'Sign in' };

type SearchParams = Promise<{ next?: string; error?: string }>;

export default function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="center-page" id="main">
      <div {...reveal(0, 'card auth-card')}>
        <div className="spread align-start">
          <Brand href="/login" />
          <ThemeToggle />
        </div>
        <Suspense fallback={<div className="skeleton h" />}>
          <LoginContent searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function LoginContent({ searchParams }: { searchParams: SearchParams }) {
  const { next, error } = await searchParams;
  return (
    <>
      {error && (
        <p className="form-error mb-md" role="alert">
          That sign-in link didn&apos;t work or has expired. Send a new one.
        </p>
      )}
      <LoginForm next={next ?? '/dashboard'} />
    </>
  );
}
