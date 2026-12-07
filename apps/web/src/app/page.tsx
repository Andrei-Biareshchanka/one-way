import { LocalGame } from "@/game/LocalGame";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 py-6">
      <h1 className="text-4xl font-semibold tracking-tight">One Way</h1>
      <LocalGame />
    </main>
  );
}
