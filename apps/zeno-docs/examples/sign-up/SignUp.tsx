import type { ReactNode } from 'react';

interface SignUpProps {
  email?: string;
  error?: string;
}

export function SignUp({ email, error }: SignUpProps): ReactNode {
  return (
    <form className="zeno-stack" action="/sign-up" method="post">
      <div className="zeno-field">
        <label className="zeno-label" htmlFor="email" data-required="">
          Email
        </label>
        <input
          className="zeno-input"
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={email}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'email-error' : undefined}
        />
        {error && (
          <p className="zeno-field-error" id="email-error">
            {error}
          </p>
        )}
      </div>
      <label className="zeno-choice">
        <input className="zeno-checkbox" type="checkbox" name="updates" />
        Send me product updates
      </label>
      <div>
        <button className="zeno-button">Create account</button>
      </div>
    </form>
  );
}
