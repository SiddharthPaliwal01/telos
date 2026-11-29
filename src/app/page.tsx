import Link from 'next/link';
import { Brand } from '@/components/layout/Brand';

// The proxy normally redirects "/" to the dashboard or sign-in page; this is a fallback.
export default function HomePage() {
  return (
    <main className="center-page" id="main">
      <div className="card auth-card">
        <Brand href="/" />
        <p className="sub m-0">
          Find government exams and private-sector jobs that fit you, and prepare for them.
        </p>
        <div className="row mt-lg">
          <Link className="btn primary" href="/dashboard">
            Open dashboard
          </Link>
          <Link className="btn" href="/login">
            Sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
