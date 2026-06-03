import { SignupForm } from '@/components/auth/SignupForm';
import Link from 'next/link';

export default function SignupPage() {
  return (
    <div className="card p-8 animate-slide-up">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-medium text-ink mb-1">Create an account</h1>
        <p className="text-sm text-ink-muted">Start managing tasks with your team</p>
      </div>
      <SignupForm />
      <p className="mt-6 text-center text-sm text-ink-muted">
        Already have an account?{' '}
        <Link href="/auth/login" className="text-ink font-medium hover:text-amber-brand transition-colors">
          Sign in
        </Link>
      </p>
    </div>
  );
}
