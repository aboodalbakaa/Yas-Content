"use client";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="rounded-2xl border border-red-500/30 p-4">
      <p className="font-medium">Something went wrong</p>
      <p className="mt-1 text-sm text-white/60">{error.message}</p>
      <button className="mt-3 min-h-11 rounded-full bg-white/10 px-4" onClick={reset}>Try again</button>
    </div>
  );
}
