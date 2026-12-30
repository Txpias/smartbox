import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(shown) => {
        if (!shown) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-xs" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-3xl bg-panel p-6 text-ink shadow-2xl focus:outline-none">
          <Dialog.Title className="pr-10 text-xl font-bold tracking-tight wrap-anywhere">
            {title}
          </Dialog.Title>
          <Dialog.Description className="mt-1.5 mb-6 text-sm leading-6 wrap-anywhere text-muted">
            {description}
          </Dialog.Description>
          <Dialog.Close className="icon-btn absolute top-4 right-4" aria-label="Sulje">
            <X size={19} />
          </Dialog.Close>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
