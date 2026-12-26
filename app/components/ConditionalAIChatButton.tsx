
"use client";

import { usePathname } from "next/navigation";
import AIChatButton from "@/components/ai/AIChatButton";

export default function ConditionalAIChatButton() {
  const pathname = usePathname();

  if (pathname === "/login" || pathname === "/register") {
    return null;
  }

  return <AIChatButton />;
}
