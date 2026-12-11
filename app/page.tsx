import Link from "next/link";

import { WelcomeMessage } from "@/components/welcome-message";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4">
      <WelcomeMessage />
      <Link href="/products" className="text-blue-700 underline">
        Products
      </Link>
    </main>
  );
}
