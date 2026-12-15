import Link from "next/link";

import { BUTTON_CLASS } from "@/shared/buttonClass";

export function SearchingScreen() {
  return (
    <section
      aria-label="Searching for an opponent"
      className="flex flex-col items-center gap-3"
    >
      <p aria-live="polite" className="font-medium">
        Searching for an opponent…
      </p>
      <Link href="/" className={BUTTON_CLASS}>
        Cancel
      </Link>
    </section>
  );
}
