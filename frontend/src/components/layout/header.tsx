import { useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { Cpu, FlaskConical, LayoutDashboard, ListChecks, Moon, Settings2, Sun } from "lucide-react";
import { isDemo } from "@/data/client";
import { address, type View } from "@/lib/navigation";
import { Settings } from "./settings";

const tabs = [
  ["overview", "Yleiskuva", LayoutDashboard],
  ["devices", "Laitteet", Cpu],
  ["events", "Tapahtumat", ListChecks],
] as const;

export function Header({ view, id }: { view: View; id?: string }) {
  const [open, setOpen] = useState(false);
  const { setTheme } = useTheme();
  return (
    <header className="border-b border-line bg-panel">
      <div className="shell flex flex-wrap items-center justify-between gap-x-4">
        <Link
          href={address("overview", id)}
          className="flex h-16 items-center gap-2 text-[22px] font-bold tracking-tighter md:h-18.5"
        >
          <span className="size-9 bg-[url('/smartbox.svg')] bg-contain bg-no-repeat" aria-hidden />
          Smartbox
        </Link>
        <nav
          className="order-last flex h-12 w-full justify-between gap-2 md:order-0 md:h-18.5 md:w-auto md:gap-6 lg:gap-9"
          aria-label="Päävalikko"
        >
          {tabs.map(([key, title, Icon]) => (
            <Link
              key={key}
              href={address(key, id)}
              aria-current={key === view ? "page" : undefined}
              className="nav-item"
            >
              <Icon size={18} aria-hidden />
              {title}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-0.5 sm:gap-2">
          {isDemo && (
            <button
              title="Demotila"
              aria-label="Demotilan tiedot"
              onClick={() => setOpen(true)}
              className="mr-1 inline-flex items-center gap-1.5 rounded-full bg-soft px-2.5 py-1.5 text-xs font-medium text-muted hover:text-ink"
            >
              <FlaskConical size={15} />
              <span className="hidden sm:inline">Demotila</span>
            </button>
          )}
          <button
            className="icon-btn"
            aria-label="Vaihda vaalea tai tumma teema"
            title="Vaihda teemaa"
            onClick={() =>
              setTheme(document.documentElement.classList.contains("dark") ? "light" : "dark")
            }
          >
            <Moon size={20} className="dark:hidden" />
            <Sun size={20} className="hidden dark:block" />
          </button>
          <button
            type="button"
            className="icon-btn"
            aria-label="Asetukset"
            title="Asetukset"
            onClick={() => setOpen(true)}
          >
            <Settings2 size={21} />
          </button>
        </div>
      </div>
      <Settings open={open} onClose={() => setOpen(false)} />
    </header>
  );
}
