import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="col lost">
      <p className="label">Error 404</p>
      <h1 className="name">There&apos;s nothing here.</h1>
      <p>The link might be old, or there&apos;s a typo in it.</p>
      <Link href="/" className="pill">Back to home</Link>
    </main>
  );
}
