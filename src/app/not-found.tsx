import Link from "next/link";

export default function NotFound() {
  return (
    <main className="hero-bg grid min-h-screen place-items-center p-6 text-center">
      <div>
        <p className="text-sm font-medium text-muted">404</p>
        <h1 className="mt-2 text-4xl font-medium">This page has moved or sold</h1>
        <Link href="/properties" className="btn-dark mt-8">Browse properties</Link>
      </div>
    </main>
  );
}
