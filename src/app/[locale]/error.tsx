"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold text-black">Something went wrong / Une erreur est survenue</h1>
      <p className="mt-3 text-sm text-neutral-700">Please try again.</p>
      <button onClick={reset} className="mt-6 inline-flex min-h-11 items-center justify-center rounded-none bg-black px-5 py-3 text-sm font-semibold text-white">Retry</button>
    </div>
  );
}
