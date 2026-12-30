import { AlertCircle, LoaderCircle, RadioTower } from "lucide-react";

export function Loading({ label = "Haetaan tietoja" }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex flex-1 items-center justify-center gap-2 py-12 text-sm text-muted"
    >
      <LoaderCircle size={18} className="animate-spin" />
      {label}…
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center text-sm text-muted">
      <RadioTower aria-hidden size={24} />
      {children}
    </div>
  );
}

export function Failure({ retry, message }: { retry: () => void; message: string }) {
  return (
    <div
      role="alert"
      className="flex flex-1 flex-wrap items-center justify-center gap-3 rounded-xl bg-danger-soft p-4 text-center text-sm text-danger"
    >
      <AlertCircle aria-hidden size={18} />
      <span>{message}</span>
      <button className="font-semibold underline underline-offset-4" onClick={() => retry()}>
        Yritä uudelleen
      </button>
    </div>
  );
}
