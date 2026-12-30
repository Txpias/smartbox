import * as Menu from "@radix-ui/react-dropdown-menu";
import { Check, ChevronDown, Cpu, Plus } from "lucide-react";
import Link from "next/link";
import type { Device } from "@/data/contracts";
import { address, type View } from "@/lib/navigation";

export function DevicePicker({
  device,
  devices,
  hero = false,
  view = "overview",
}: {
  device: Device;
  devices: Device[];
  hero?: boolean;
  view?: View;
}) {
  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label={"Vaihda laitetta, valittu " + device.name}
        className={hero ? "hero-picker" : "btn max-w-full"}
      >
        {!hero && <Cpu size={17} />}
        <span className="truncate">{device.name}</span>
        <ChevronDown size={hero ? 21 : 17} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content sideOffset={10} align="start" collisionPadding={14} className="menu">
          <Menu.Label className="px-3 py-2 text-xs font-medium text-muted">
            Valitse laite
          </Menu.Label>
          {devices.map((item) => (
            <Menu.Item asChild key={item.id}>
              <Link href={address(view, item.id)} className="menu-item">
                <Cpu size={17} />
                <span className="min-w-0 flex-1 truncate">{item.name}</span>
                {device.id === item.id && <Check size={17} className="text-accent" />}
              </Link>
            </Menu.Item>
          ))}
          <Menu.Separator className="my-1 border-t border-line" />
          <Menu.Item asChild>
            <Link className="menu-item text-accent" href={address("devices", device.id)}>
              <Plus size={16} />
              Hallitse laitteita
            </Link>
          </Menu.Item>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}
