'use client';

import { useActionState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { sendSignInLink, verifySignInCode, type SignInState } from '../actions';

/** Email sign-in: ask for an email, then wait for the link (or type the code). */
export function LoginForm({ next }: { next: string }) {
  const [sent, sendLink, sending] = useActionState<SignInState, FormData>(sendSignInLink, {
    step: 'email',
    next,
  });
  const [checked, verifyCode, verifying] = useActionState<SignInState, FormData>(verifySignInCode, {
    step: 'code',
  });

  if (sent.step === 'email') {
    return (
      <form action={sendLink} className="stack gap-md wizard-step">
        <div>
          <p className="eyebrow">Welcome</p>
          <h1 className="h-md">Sign in</h1>
          <p className="sub">No password needed. We&apos;ll email you a sign-in link.</p>
        </div>
        <input type="hidden" name="next" value={next} />
        <label className="field">
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            defaultValue={sent.email}
            placeholder="you@example.com"
            autoFocus
          />
        </label>
        {sent.error && (
          <p className="form-error" role="alert">
            {sent.error}
          </p>
        )}
        <button className="primary" type="submit" disabled={sending}>
          <Icon name="mail" />
          {sending ? 'Sending…' : 'Email me a sign-in link'}
        </button>
      </form>
    );
  }

  return (
    <div className="wizard-step">
      <p className="eyebrow">Check your inbox</p>
      <h1 className="h-md">We emailed you</h1>
      <p className="sub">
        Open the email sent to <strong>{sent.email}</strong> and tap the sign-in link on this
        device. If the email shows a code instead, type it here.
      </p>

      <form action={verifyCode} className="stack gap-sm mt-md">
        <input type="hidden" name="email" value={sent.email} />
        <input type="hidden" name="next" value={sent.next} />
        <label className="field">
          Sign-in code
          <input
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="123456"
            maxLength={10}
          />
        </label>
        {checked.error && (
          <p className="form-error" role="alert">
            {checked.error}
          </p>
        )}
        <button className="primary" type="submit" disabled={verifying}>
          {verifying ? 'Checking…' : 'Sign in with code'}
        </button>
      </form>

      <form action={sendLink} className="mt-sm">
        <input type="hidden" name="email" value={sent.email} />
        <input type="hidden" name="next" value={sent.next} />
        <button className="ghost small" type="submit" disabled={sending}>
          Send it again
        </button>
      </form>
    </div>
  );
}
