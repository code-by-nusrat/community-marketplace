
"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
};

export default function ConditionalAIAssistant({ children }: Props) {
  const pathname = usePathname();

  const hiddenPaths = ["/login", "/register"];

  if (hiddenPaths.includes(pathname)) {
    return null;
  }

  return <>{children}</>;
}
