import { LoginForm } from '@/components/auth/LoginForm';
import Link from 'next/link';

export default function LoginPage() {
  return (
    <div className="card p-8 animate-slide-up">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-medium text-ink mb-1">Welcome back</h1>
        <p className="text-sm text-ink-muted">Sign in to your workspace</p>
      </div>
      <LoginForm />
      <p className="mt-6 text-center text-sm text-ink-muted">
        No account?{' '}
        <Link href="/auth/signup" className="text-ink font-medium hover:text-amber-brand transition-colors">
          Create one free
        </Link>
      </p>
    </div>
  );
}
