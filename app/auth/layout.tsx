export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-canvas grid place-items-center p-4">
      <div className="w-full max-w-md">
        {/* Wordmark */}
        <div className="mb-8 text-center">
          <span className="font-display text-2xl font-medium text-ink tracking-tight">
            Task<span className="text-amber-brand">Flow</span>
          </span>
        </div>
        {children}
      </div>
    </main>
  );
}
