import Link from "next/link";

export default function HomePage() {
  return (
    <main>
      <h1>PerformanceLab</h1>
      <p>
        <Link href="/login">Login</Link> | <Link href="/register">Register</Link>
      </p>
    </main>
  );
}
