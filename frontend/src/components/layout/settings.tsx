import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { isDemo } from "@/data/client";
import { choices, updateInterval, useIntervalSetting } from "@/hooks/use-preferences";
import { Modal } from "@/components/ui/dialog";

const themes = [
  ["light", "Vaalea", Sun],
  ["dark", "Tumma", Moon],
  ["system", "Laite", Monitor],
] as const;
export function Settings({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { theme, setTheme } = useTheme();
  const refresh = useIntervalSetting();
  return (
    <Modal
      title="Asetukset"
      description="Valinnat tallentuvat tähän selaimeen."
      open={open}
      onClose={onClose}
    >
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Teema</legend>
        <div className="segments grid grid-cols-3">
          {themes.map(([id, label, Icon]) => (
            <button
              type="button"
              className="flex items-center justify-center gap-1.5"
              key={id}
              onClick={() => setTheme(id)}
              aria-pressed={theme === id}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="mt-5 grid gap-2 text-sm font-semibold">
        Tilatietojen päivitysväli
        <select
          className="field font-normal"
          value={refresh}
          onChange={(e) => updateInterval(Number(e.target.value))}
        >
          {choices.map((n) => (
            <option key={n} value={n}>
              {n ? n / 1000 + " sekuntia" : "Vain käsin"}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-6 rounded-xl bg-soft p-4 text-sm">
        <h3 className="font-semibold">{isDemo ? "Demotila" : "Smartbox API"}</h3>
        <p className="mt-1 leading-6 text-muted">
          {isDemo
            ? "Mittaukset ovat simuloituja. Laite- ja valomuutokset tallentuvat vain tähän selaimeen. Voit kokeilla useita ESP-laitteita Laitteet-sivulla."
            : "Mittaukset ja ohjaus käyttävät määritettyä FastAPI-palvelinta."}
        </p>
        <p className="mt-2 text-xs text-muted">Kaikki kellonajat näytetään Suomen ajassa.</p>
      </div>
    </Modal>
  );
}
