import { BOARD_SIZE } from "@one-way/core";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-2">
      <h1 className="text-4xl font-semibold tracking-tight">One Way</h1>
      <p className="text-zinc-500">
        {BOARD_SIZE} × {BOARD_SIZE}
      </p>
    </main>
  );
}
