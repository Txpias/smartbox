import { useId } from "react";
import type { Light } from "@/data/contracts";
import { valueLabel } from "@/lib/format";

type Props = { temperature?: number | null; connected: boolean; led?: Light | null };

// The top, front and right panels share a 145-unit square projected onto two axes.
// Per-instance IDs keep SVG gradients local when several devices are displayed.
export function DeviceRender({ temperature, connected, led }: Props) {
  const uid = useId().replaceAll(":", "");
  const fill = (name: string) => "url(#" + uid + name + ")";
  const light = connected && led?.enabled ? led.brightness / 100 : 0;
  const color = led?.color ?? "#13dba2";
  const rim = "M35 88 Q28 95 43 102 L149 149 Q167 157 183 148 L282 91 Q296 83 288 77";
  const shell =
    "M35 88 Q28 95 43 102 L149 149 Q167 157 183 148 L282 91 Q296 83 288 77 L291 83 L291 139 Q291 145 281 151 L183 207 Q167 216 149 208 L43 161 Q33 156 33 149 L33 95 Z";
  return (
    <svg viewBox="0 0 326 244" fill="none" aria-hidden="true" className="device-render">
      <defs>
        <linearGradient id={uid + "face"} x1="0" x2=".95" y1=".1" y2="1">
          <stop stopColor="#ffffff" />
          <stop offset=".46" stopColor="#f4f9fa" />
          <stop offset=".95" stopColor="#cddedc" />
        </linearGradient>
        <linearGradient id={uid + "wall"}>
          <stop stopColor="#a1bcb9" />
          <stop offset=".055" stopColor="#d0dfdc" />
          <stop offset=".46" stopColor="#c3d6d4" />
          <stop offset=".525" stopColor="#b5cdca" />
          <stop offset=".585" stopColor="#86aaa9" />
          <stop offset=".95" stopColor="#6d9593" />
          <stop offset="1" stopColor="#86aba8" />
        </linearGradient>
        <linearGradient id={uid + "shade"} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#032d2e" stopOpacity="0" />
          <stop offset=".66" stopColor="#032d2e" stopOpacity=".09" />
          <stop offset="1" stopColor="#022328" stopOpacity=".45" />
        </linearGradient>
        <linearGradient id={uid + "oled"} x1="0" x2=".8" y1="0" y2="1">
          <stop stopColor="#384b51" />
          <stop offset=".6" stopColor="#18252b" />
          <stop offset="1" stopColor="#0d181b" />
        </linearGradient>
        <filter id={uid + "blur"} x="-40%" y="-200%" width="180%" height="500%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <filter id={uid + "light"} x="-30%" y="-80%" width="160%" height="260%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <pattern id={uid + "holes"} width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="3.5" cy="4.3" r="1.85" fill="white" />
          <circle cx="3.5" cy="3.4" r="1.75" fill="#849999" />
          <circle cx="3.5" cy="3.1" r="1.22" fill="#354d50" />
        </pattern>
      </defs>
      <ellipse
        cx="169"
        cy="200"
        rx="110"
        ry="17"
        fill="#001a18"
        opacity=".65"
        filter={fill("blur")}
      />
      <path
        d="M37 151 159 213 287 148 165 114Z"
        fill={color}
        opacity={light * 0.48}
        filter={fill("blur")}
      />
      <path d={shell} fill="#345559" transform="translate(0 3)" />
      <path d={shell} fill={fill("wall")} />
      <path d={shell} fill={fill("shade")} />
      <path d={rim} stroke="#527c7c" strokeWidth="5" transform="translate(0 14)" />
      <path d={rim} stroke="#d8e6e3" strokeWidth="1.8" transform="translate(0 16)" />
      <g opacity={light > 0 ? 0.65 + 0.35 * light : 0} style={{ color }}>
        <path
          d={rim}
          stroke="currentColor"
          strokeWidth="10"
          transform="translate(0 14)"
          filter={fill("light")}
          opacity={light}
        />
        <path d={rim} stroke="currentColor" strokeWidth="3.5" transform="translate(0 14)" />
        <path
          d={rim}
          stroke="white"
          opacity={light * 0.8}
          strokeWidth="1.3"
          transform="translate(0 13)"
        />
      </g>
      <g transform="matrix(.965 .426 0 1 32 97)">
        <rect x="54" y="32" width="29" height="11" rx="5.4" fill="#f3ffff" opacity=".5" />
        <rect x="54" y="31" width="29" height="11" rx="5.4" fill="#57726f" />
        <rect x="55.3" y="32" width="26.4" height="8.5" rx="4" fill="#102326" />
        <rect x="60" y="35" width="17" height="2.6" rx="1" fill="#506663" />
        <circle cx="107" cy="36" r="3.3" fill="#57726f" />
        <circle cx="107" cy="36" r="2.3" fill={connected ? "#28ffb6" : "#162724"} />
      </g>
      <g transform="matrix(.88 -.505 0 1 167 156)">
        {Array.from({ length: 11 }, (_, i) => (
          <g key={i} transform={`translate(${25 + i * 9},27)`}>
            <rect x="1" y="1" width="4.5" height="21" rx="2.25" fill="#c7e9e6" opacity=".5" />
            <rect width="4.5" height="21" rx="2.25" fill="#243e42" />
            <rect y="2" width="1" height="17" rx=".5" fill="#4a696e" />
          </g>
        ))}
      </g>
      <g transform="matrix(.965 .426 -.88 .505 155 19)">
        <rect y="1" width="145" height="145" rx="19" fill="#b9cccb" />
        <rect
          width="145"
          height="145"
          rx="19"
          fill={fill("face")}
          stroke="white"
          strokeWidth="1.2"
        />
        <rect x="22" y="17" width="101" height="111" rx="12" fill={fill("holes")} />
        <rect x="15" y="43" width="115" height="57" rx="8" fill={fill("face")} />
        <rect
          x="26"
          y="49"
          width="93"
          height="45"
          rx="7"
          fill="#ecf8f5"
          stroke="#adbfbe"
          strokeWidth="2"
        />
        <rect
          x="26"
          y="47"
          width="93"
          height="45"
          rx="7"
          fill="#091c1e"
          stroke="#637876"
          strokeWidth="1.2"
        />
        <rect x="29" y="50" width="87" height="39" rx="5" fill={fill("oled")} />
        {connected && (
          <>
            <text
              x="61"
              y="77"
              textAnchor="middle"
              fill="#e1fff6"
              fontSize={valueLabel(temperature).length > 4 ? 16 : 20}
              fontWeight="600"
              letterSpacing="-1"
            >
              {temperature == null ? "–" : valueLabel(temperature) + "°"}
            </text>
            {[4, 7, 10, 13].map((h, i) => (
              <rect
                key={h}
                x={91 + i * 4.6}
                y={75 - h}
                width="2.7"
                height={h}
                rx="1"
                fill="#4efdc4"
              />
            ))}
          </>
        )}
      </g>
    </svg>
  );
}
