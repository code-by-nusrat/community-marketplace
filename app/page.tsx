import { Button } from "@heroui/react";

// Temporary setup-verification placeholder. No product/business logic lives here.
export default function Home() {
  return (
    <main className="flex min-h-full flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-3xl font-semibold">Bechedaw</h1>
      <p className="text-foreground/70">Client workspace initialized.</p>
      <Button>Setup check</Button>
    </main>
  );
}
