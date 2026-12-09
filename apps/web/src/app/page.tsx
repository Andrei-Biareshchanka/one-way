import Link from "next/link";

import { JoinRoomForm } from "@/online/JoinRoomForm";
import { BUTTON_CLASS } from "@/shared/buttonClass";

export default function MenuPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 py-6">
      <h1 className="text-4xl font-semibold tracking-tight">One Way</h1>
      <nav aria-label="Local game" className="flex flex-col gap-2 text-center">
        <Link href="/local/2" className={BUTTON_CLASS}>
          2 players
        </Link>
        <Link href="/local/4" className={BUTTON_CLASS}>
          4 players
        </Link>
      </nav>
      <nav aria-label="Online game" className="flex flex-col gap-2 text-center">
        <Link href="/online/2" className={BUTTON_CLASS}>
          Online · 2 players
        </Link>
        <Link href="/online/4" className={BUTTON_CLASS}>
          Online · 4 players
        </Link>
      </nav>
      <JoinRoomForm />
    </main>
  );
}
