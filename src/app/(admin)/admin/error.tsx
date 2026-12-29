"use client";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="rounded-xl border border-line p-4">
      <p>{error.message}</p>
      <button className="mt-3 min-h-11 rounded-full bg-card px-4" onClick={reset}>Try again</button>
    </div>
  );
}
