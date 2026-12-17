import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="h-app">Not found</h1>
      <p className="mt-2 text-muted">That page or tracking code is not active.</p>
      <Link className="mt-6 inline-flex min-h-11 items-center text-accent" href="/">Back to YAS</Link>
    </main>
  );
}
