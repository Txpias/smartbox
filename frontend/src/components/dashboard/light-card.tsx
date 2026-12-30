import { useState } from "react";
import * as Switch from "@radix-ui/react-switch";
import { Check, Lightbulb, LoaderCircle, Palette, Sun, SunMedium } from "lucide-react";
import { useLight } from "@/hooks/use-smartbox";
import type { Light } from "@/data/contracts";
import { Empty } from "@/components/ui/feedback";
import { Modal } from "@/components/ui/dialog";

const colors = [
  ["Valkoinen", "#ffffff"],
  ["Lämmin", "#ffb14d"],
  ["Koralli", "#ff6269"],
  ["Violetti", "#9b76ff"],
  ["Sininen", "#4488ff"],
  ["Minttu", "#13dba2"],
] as const;
type Props = { id: string; led: Light | null; connected: boolean };

export function LightCard({ id, led, connected }: Props) {
  const { mutation: command, pending } = useLight(id);
  const [brightness, setBrightness] = useState<number | null>(null);
  const [custom, setCustom] = useState<string | null>(null);
  const value = command.isPending ? command.variables : led;
  const percent = brightness ?? value?.brightness ?? 0;
  const color = value?.color.toLowerCase();
  const locked = !connected || pending || command.isPending;
  function send(patch: Partial<Light>) {
    if (!led || locked) return;
    command.mutate({ ...led, ...patch });
  }
  // Preview each local drag, but issue only one MQTT-bound command on release.
  function commitBrightness(n: number) {
    setBrightness(null);
    if (n !== led?.brightness) send({ brightness: n });
  }
  const selected = colors.find(([, hex]) => hex === color);
  return (
    <section className="panel panel-pad light-card flex flex-col" aria-label="LED-ohjaus">
      <div className="flex items-center justify-between gap-2">
        <h2 className="title flex items-center gap-2.5">
          <span
            className={
              value?.enabled && connected
                ? "badge-icon bg-mint text-accent"
                : "badge-icon bg-soft text-muted"
            }
          >
            <Lightbulb size={21} />
          </span>
          LED-ohjaus
        </h2>
        {value && (
          <div className="flex items-center gap-2">
            {pending && <LoaderCircle className="animate-spin" size={16} aria-label="Lähetetään" />}
            <Switch.Root
              className="toggle"
              aria-label="LED-valo"
              checked={value.enabled}
              onCheckedChange={(enabled) => send({ enabled })}
              disabled={locked}
            >
              <Switch.Thumb className="thumb" />
            </Switch.Root>
          </div>
        )}
      </div>
      {!value ? (
        <Empty>LED-ohjaus ei ole käytettävissä.</Empty>
      ) : (
        <>
          <fieldset disabled={locked || !value.enabled} className="light-controls min-w-0 flex-1">
            <div>
              <label htmlFor="brightness" className="row-label">
                Kirkkaus <span className="readout">{percent} %</span>
              </label>
              <div className="mt-4 flex items-center gap-3 text-muted">
                <SunMedium size={17} />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={percent}
                  id="brightness"
                  className="brightness min-w-0 flex-1"
                  aria-valuetext={percent + " prosenttia"}
                  style={{
                    background: `linear-gradient(to right, var(--temperature) ${percent}%, var(--track) ${percent}%)`,
                  }}
                  onChange={(event) => setBrightness(event.target.valueAsNumber)}
                  onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
                  onPointerUp={(event) => commitBrightness(event.currentTarget.valueAsNumber)}
                  onPointerCancel={() => setBrightness(null)}
                  onKeyUp={(event) => {
                    if (brightness !== null) commitBrightness(event.currentTarget.valueAsNumber);
                  }}
                  onBlur={() => {
                    if (brightness !== null) commitBrightness(brightness);
                  }}
                />
                <Sun size={21} />
              </div>
            </div>
            <div className="border-t border-line pt-5">
              <div className="row-label">
                Valon väri{" "}
                <span className="text-sm font-normal text-muted">
                  {selected?.[0] ?? color?.toUpperCase()}
                </span>
              </div>
              <div
                className="mt-4 flex items-center justify-between gap-1"
                role="group"
                aria-label="Valitse väri"
              >
                {colors.map(([name, hex]) => (
                  <button
                    type="button"
                    className="swatch"
                    key={hex}
                    title={name}
                    aria-label={name}
                    aria-pressed={hex === color}
                    style={{ background: hex }}
                    onClick={() => {
                      if (hex !== color) send({ color: hex });
                    }}
                  >
                    {hex === color && (
                      <Check
                        size={17}
                        strokeWidth={2.6}
                        color={
                          ["Minttu", "Valkoinen", "Lämmin"].includes(name) ? "#083e38" : "white"
                        }
                      />
                    )}
                  </button>
                ))}
                <button
                  className="swatch rainbow"
                  aria-label="Oma väri"
                  title="Oma väri"
                  aria-pressed={!selected}
                  onClick={() => setCustom(value.color)}
                >
                  <span className="grid size-[68%] place-items-center rounded-full bg-panel">
                    <Palette className="text-ink" size={14} />
                  </span>
                </button>
              </div>
            </div>
          </fieldset>
          <div aria-live="polite">
            {command.isError ? (
              <p className="mt-3 text-xs text-danger">
                Komentoa ei vahvistettu. Tarkista yhteys ja yritä uudelleen.
              </p>
            ) : !connected ? (
              <p className="mt-3 text-xs text-muted">Ohjaus odottaa laiteyhteyttä.</p>
            ) : null}
          </div>
          <Modal
            title="Oma väri"
            description="Valitse LED-valolle sävy värivalitsimesta."
            open={custom !== null}
            onClose={() => setCustom(null)}
          >
            <label className="mb-5 flex items-center justify-between gap-4 rounded-lg bg-soft p-3 font-mono">
              {custom?.toUpperCase()}
              <input
                aria-label="Värivalitsin"
                type="color"
                value={custom ?? "#ffffff"}
                className="h-12 w-28 cursor-pointer"
                onChange={(e) => setCustom(e.target.value)}
              />
            </label>
            <button
              className="btn primary w-full"
              disabled={locked || !value.enabled}
              onClick={() => {
                if (custom) send({ color: custom });
                setCustom(null);
              }}
            >
              Käytä väriä
            </button>
          </Modal>
        </>
      )}
    </section>
  );
}
