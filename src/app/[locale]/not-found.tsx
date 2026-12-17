import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold text-black">Page not found / Page introuvable</h1>
      <Link href="/fr" className="mt-6 inline-flex min-h-11 items-center justify-center rounded-none bg-black px-5 py-3 text-sm font-semibold text-white">Home</Link>
    </div>
  );
}
