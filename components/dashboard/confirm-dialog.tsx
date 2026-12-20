"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  confirmTone = "danger",
  busy,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  confirmTone?: "danger" | "primary";
  busy?: boolean;
  onConfirm: () => void | Promise<void>;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:justify-end">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={busy}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => void onConfirm()}
            disabled={busy}
            className={
              confirmTone === "danger"
                ? "bg-red-600 text-white hover:bg-red-700"
                : "bg-[#002F39] text-white hover:bg-[#004653]"
            }
          >
            {busy ? "Working..." : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function useConfirmDialog() {
  const [state, setState] = useState<{
    open: boolean;
    title: string;
    description: string;
    confirmLabel?: string;
    confirmTone?: "danger" | "primary";
    action: (() => Promise<void>) | null;
  }>({ open: false, title: "", description: "", action: null });
  const [busy, setBusy] = useState(false);

  function confirm(opts: {
    title: string;
    description: string;
    confirmLabel?: string;
    confirmTone?: "danger" | "primary";
    action: () => Promise<void>;
  }) {
    setState({ open: true, ...opts });
  }

  async function run() {
    if (!state.action) return;
    setBusy(true);
    try {
      await state.action();
      setState((s) => ({ ...s, open: false, action: null }));
    } finally {
      setBusy(false);
    }
  }

  const dialog = (
    <ConfirmDialog
      open={state.open}
      onOpenChange={(open) => setState((s) => ({ ...s, open }))}
      title={state.title}
      description={state.description}
      confirmLabel={state.confirmLabel}
      confirmTone={state.confirmTone}
      busy={busy}
      onConfirm={run}
    />
  );

  return { confirm, dialog };
}
