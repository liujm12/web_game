import type { PatrolEscapeVehicle } from "@/lib/patrol-escape";

type Palette = {
  bodyStart: string;
  bodyEnd: string;
  roof: string;
  trim: string;
  accent: string;
};

const PALETTES: Record<PatrolEscapeVehicle["color"], Palette> = {
  police: {
    bodyStart: "#f8fafc",
    bodyEnd: "#cbd5e1",
    roof: "#0f172a",
    trim: "#38bdf8",
    accent: "#0284c7",
  },
  blue: {
    bodyStart: "#38bdf8",
    bodyEnd: "#1d4ed8",
    roof: "#0ea5e9",
    trim: "#bae6fd",
    accent: "#0369a1",
  },
  amber: {
    bodyStart: "#fcd34d",
    bodyEnd: "#ea580c",
    roof: "#f59e0b",
    trim: "#fef3c7",
    accent: "#9a3412",
  },
  green: {
    bodyStart: "#86efac",
    bodyEnd: "#059669",
    roof: "#34d399",
    trim: "#dcfce7",
    accent: "#065f46",
  },
  rose: {
    bodyStart: "#fda4af",
    bodyEnd: "#e11d48",
    roof: "#fb7185",
    trim: "#ffe4e6",
    accent: "#881337",
  },
  violet: {
    bodyStart: "#c4b5fd",
    bodyEnd: "#6d28d9",
    roof: "#a78bfa",
    trim: "#ede9fe",
    accent: "#4c1d95",
  },
  slate: {
    bodyStart: "#cbd5e1",
    bodyEnd: "#475569",
    roof: "#94a3b8",
    trim: "#f1f5f9",
    accent: "#1e293b",
  },
};

function PoliceCruiserSvg({
  gradId,
  sirenActive,
}: {
  gradId: string;
  sirenActive: boolean;
}) {
  return (
    <g>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
        <linearGradient id={`${gradId}-beam`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Headlight beams pointing right toward exit */}
      <polygon points="184,19 200,7 200,37 184,31" fill={`url(#${gradId}-beam)`} />
      <polygon points="184,69 200,63 200,93 184,81" fill={`url(#${gradId}-beam)`} />

      {/* Wheels */}
      <rect x="30" y="6" width="28" height="9" rx="4" fill="#090d16" />
      <rect x="134" y="6" width="28" height="9" rx="4" fill="#090d16" />
      <rect x="30" y="85" width="28" height="9" rx="4" fill="#090d16" />
      <rect x="134" y="85" width="28" height="9" rx="4" fill="#090d16" />

      {/* Ground shadow */}
      <rect x="12" y="13" width="176" height="74" rx="22" fill="#020617" opacity="0.45" />

      {/* Main cruiser body */}
      <rect
        x="10"
        y="12"
        width="178"
        height="76"
        rx="22"
        fill={`url(#${gradId})`}
        stroke="#e0f2fe"
        strokeWidth="2.5"
      />

      {/* Navy tactical front & rear bumpers / hood accents */}
      <path
        d="M 10 34 Q 10 12 32 12 L 54 12 L 54 88 L 32 88 Q 10 88 10 66 Z"
        fill="#0f172a"
        opacity="0.92"
      />
      <path
        d="M 150 12 L 166 12 Q 188 12 188 34 L 188 66 Q 188 88 166 88 L 150 88 Z"
        fill="#0f172a"
        opacity="0.92"
      />

      {/* Side police stripes */}
      <rect x="52" y="16" width="100" height="4" rx="2" fill="#0284c7" />
      <rect x="52" y="80" width="100" height="4" rx="2" fill="#0284c7" />

      {/* Cabin / roof */}
      <rect
        x="52"
        y="22"
        width="96"
        height="56"
        rx="14"
        fill="#f8fafc"
        stroke="#94a3b8"
        strokeWidth="1.8"
      />

      {/* Rear window */}
      <path d="M 56 28 Q 62 24 72 25 L 72 75 Q 62 76 56 72 Z" fill="#0f172a" />
      {/* Front windshield */}
      <path d="M 122 25 Q 138 25 144 30 L 144 70 Q 138 75 122 75 Z" fill="#0f172a" />
      {/* Windshield glass sheen */}
      <path d="M 127 29 L 139 32 L 135 50 L 125 46 Z" fill="#7dd3fc" opacity="0.35" />

      {/* Side mirrors */}
      <rect x="130" y="7" width="10" height="7" rx="3" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.2" />
      <rect x="130" y="86" width="10" height="7" rx="3" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.2" />

      {/* Roof unit number */}
      <text
        x="86"
        y="55"
        textAnchor="middle"
        fill="#0f172a"
        fontSize="16"
        fontWeight="900"
        fontFamily="system-ui, sans-serif"
        letterSpacing="1"
      >
        01
      </text>

      {/* Lightbar housing */}
      <rect
        x="103"
        y="25"
        width="13"
        height="50"
        rx="5"
        fill="#0f172a"
        stroke="#e2e8f0"
        strokeWidth="1.5"
      />
      {/* Red & Blue LED beacons */}
      <rect
        x="105.5"
        y="28"
        width="8"
        height="19"
        rx="3"
        fill="#ef4444"
        className={sirenActive ? "patrol-siren-red" : undefined}
      />
      <rect
        x="105.5"
        y="53"
        width="8"
        height="19"
        rx="3"
        fill="#3b82f6"
        className={sirenActive ? "patrol-siren-blue" : undefined}
      />
      <circle cx="109.5" cy="50" r="2.2" fill="#f8fafc" />

      {/* Front headlights & rear taillights */}
      <rect x="182" y="19" width="5" height="12" rx="2.5" fill="#fef08a" />
      <rect x="182" y="69" width="5" height="12" rx="2.5" fill="#fef08a" />
      <rect x="11" y="20" width="4" height="13" rx="2" fill="#f43f5e" />
      <rect x="11" y="67" width="4" height="13" rx="2" fill="#f43f5e" />
    </g>
  );
}

function SedanSvg({
  color,
  gradId,
}: {
  color: PatrolEscapeVehicle["color"];
  gradId: string;
}) {
  const palette = PALETTES[color];

  return (
    <g>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette.bodyStart} />
          <stop offset="100%" stopColor={palette.bodyEnd} />
        </linearGradient>
      </defs>

      {/* Wheels */}
      <rect x="30" y="7" width="28" height="8" rx="4" fill="#090d16" />
      <rect x="134" y="7" width="28" height="8" rx="4" fill="#090d16" />
      <rect x="30" y="85" width="28" height="8" rx="4" fill="#090d16" />
      <rect x="134" y="85" width="28" height="8" rx="4" fill="#090d16" />

      {/* Chassis */}
      <rect
        x="12"
        y="13"
        width="176"
        height="74"
        rx="22"
        fill={`url(#${gradId})`}
        stroke={palette.trim}
        strokeOpacity="0.65"
        strokeWidth="2.2"
      />

      {/* Hood crease lines */}
      <line x1="148" y1="29" x2="176" y2="33" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="2" strokeLinecap="round" />
      <line x1="148" y1="71" x2="176" y2="67" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="2" strokeLinecap="round" />

      {/* Cabin */}
      <rect x="46" y="22" width="102" height="56" rx="15" fill={palette.accent} opacity="0.32" />
      {/* Rear glass */}
      <path d="M 48 28 Q 56 24 68 25 L 68 75 Q 56 76 48 72 Z" fill="#0f172a" opacity="0.88" />
      {/* Front windshield */}
      <path d="M 122 24 Q 140 25 147 31 L 147 69 Q 140 75 122 76 Z" fill="#0f172a" opacity="0.9" />
      {/* Glass glint */}
      <path d="M 127 28 L 141 32 L 136 52 L 125 46 Z" fill="#ffffff" opacity="0.24" />

      {/* Roof panel */}
      <rect
        x="68"
        y="25"
        width="54"
        height="50"
        rx="10"
        fill={palette.roof}
        stroke={palette.trim}
        strokeOpacity="0.5"
        strokeWidth="1.5"
      />

      {/* Color-distinct roof detailing (colorblind-friendly visual cues) */}
      {color === "amber" ? (
        /* Taxi sign */
        <g>
          <rect x="89" y="34" width="13" height="32" rx="4" fill="#fef9c3" stroke="#78350f" strokeWidth="1.6" />
          <line x1="95.5" y1="40" x2="95.5" y2="60" stroke="#78350f" strokeWidth="2.2" strokeDasharray="3 3" />
        </g>
      ) : null}
      {color === "rose" ? (
        /* Sport twin stripes */
        <g opacity="0.72">
          <rect x="18" y="42" width="164" height="4.5" rx="2" fill="#ffe4e6" />
          <rect x="18" y="53.5" width="164" height="4.5" rx="2" fill="#ffe4e6" />
        </g>
      ) : null}
      {color === "green" ? (
        /* Panoramic sunroof */
        <rect x="78" y="33" width="32" height="34" rx="6" fill="#064e3b" opacity="0.75" stroke="#a7f3d0" strokeWidth="1.2" />
      ) : null}
      {color === "blue" ? (
        /* Utility van roof bars */
        <g stroke="#e0f2fe" strokeOpacity="0.75" strokeWidth="2.5" strokeLinecap="round">
          <line x1="78" y1="31" x2="78" y2="69" />
          <line x1="95" y1="31" x2="95" y2="69" />
          <line x1="112" y1="31" x2="112" y2="69" />
        </g>
      ) : null}
      {color === "violet" ? (
        /* Sleek coupe chevron */
        <path d="M 86 35 L 106 50 L 86 65" fill="none" stroke="#ede9fe" strokeOpacity="0.7" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      ) : null}
      {color === "slate" ? (
        /* Utility cargo rack frame */
        <rect x="77" y="33" width="36" height="34" rx="5" fill="none" stroke="#f8fafc" strokeOpacity="0.65" strokeWidth="2" strokeDasharray="6 4" />
      ) : null}

      {/* Side mirrors */}
      <rect x="130" y="8" width="9" height="6" rx="3" fill={palette.bodyStart} stroke="#0f172a" strokeWidth="1.1" />
      <rect x="130" y="86" width="9" height="6" rx="3" fill={palette.bodyStart} stroke="#0f172a" strokeWidth="1.1" />

      {/* Headlights & taillights */}
      <rect x="182" y="20" width="5" height="12" rx="2.5" fill="#fef9c3" />
      <rect x="182" y="68" width="5" height="12" rx="2.5" fill="#fef9c3" />
      <rect x="13" y="21" width="4" height="12" rx="2" fill="#f43f5e" />
      <rect x="13" y="67" width="4" height="12" rx="2" fill="#f43f5e" />
    </g>
  );
}

function TruckSvg({
  color,
  gradId,
}: {
  color: PatrolEscapeVehicle["color"];
  gradId: string;
}) {
  const palette = PALETTES[color];

  return (
    <g>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette.bodyStart} />
          <stop offset="100%" stopColor={palette.bodyEnd} />
        </linearGradient>
      </defs>

      {/* Heavy tandem wheels */}
      <rect x="34" y="6" width="30" height="8" rx="4" fill="#090d16" />
      <rect x="76" y="6" width="30" height="8" rx="4" fill="#090d16" />
      <rect x="234" y="6" width="28" height="8" rx="4" fill="#090d16" />
      <rect x="34" y="86" width="30" height="8" rx="4" fill="#090d16" />
      <rect x="76" y="86" width="30" height="8" rx="4" fill="#090d16" />
      <rect x="234" y="86" width="28" height="8" rx="4" fill="#090d16" />

      {/* Hitch coupling */}
      <rect x="206" y="34" width="22" height="32" rx="4" fill="#0f172a" />

      {/* Cargo trailer box */}
      <rect
        x="12"
        y="12"
        width="202"
        height="76"
        rx="12"
        fill={`url(#${gradId})`}
        stroke={palette.trim}
        strokeOpacity="0.65"
        strokeWidth="2.4"
      />
      {/* Inner cargo deck */}
      <rect
        x="22"
        y="19"
        width="182"
        height="62"
        rx="7"
        fill={palette.accent}
        opacity="0.22"
        stroke={palette.trim}
        strokeOpacity="0.4"
        strokeWidth="1.5"
      />
      {/* Corrugated trailer ribs */}
      {[42, 68, 94, 120, 146, 172, 194].map((x) => (
        <line
          key={x}
          x1={x}
          y1="21"
          x2={x}
          y2="79"
          stroke={palette.trim}
          strokeOpacity="0.34"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ))}

      {/* Rear trailer lights & bumper */}
      <rect x="13" y="19" width="4" height="14" rx="2" fill="#f43f5e" />
      <rect x="13" y="67" width="4" height="14" rx="2" fill="#f43f5e" />

      {/* Front tractor cab */}
      <rect
        x="220"
        y="15"
        width="68"
        height="70"
        rx="16"
        fill={`url(#${gradId})`}
        stroke={palette.trim}
        strokeOpacity="0.8"
        strokeWidth="2.4"
      />
      {/* Cab roof */}
      <rect x="228" y="23" width="30" height="54" rx="8" fill={palette.roof} opacity="0.85" />
      {/* Wide panoramic truck windshield */}
      <path d="M 260 22 Q 276 23 280 30 L 280 70 Q 276 77 260 78 Z" fill="#0f172a" opacity="0.92" />
      <path d="M 264 26 L 275 30 L 271 50 L 262 46 Z" fill="#ffffff" opacity="0.26" />

      {/* Cab mirrors */}
      <rect x="256" y="8" width="11" height="7" rx="3" fill={palette.trim} stroke="#0f172a" strokeWidth="1.2" />
      <rect x="256" y="85" width="11" height="7" rx="3" fill={palette.trim} stroke="#0f172a" strokeWidth="1.2" />

      {/* Front headlights */}
      <rect x="282" y="21" width="5" height="13" rx="2.5" fill="#fef9c3" />
      <rect x="282" y="66" width="5" height="13" rx="2.5" fill="#fef9c3" />
    </g>
  );
}

export function PatrolEscapeVehicleSvg({
  vehicle,
  sirenActive = false,
  idPrefix = "pe",
}: {
  vehicle: PatrolEscapeVehicle;
  sirenActive?: boolean;
  idPrefix?: string;
}) {
  const isHorizontal = vehicle.orientation === "horizontal";
  const canonicalWidth = vehicle.length === 3 ? 300 : 200;
  const canonicalHeight = 100;
  const viewBox = isHorizontal
    ? `0 0 ${canonicalWidth} ${canonicalHeight}`
    : `0 0 ${canonicalHeight} ${canonicalWidth}`;
  const gradId = `${idPrefix}-${vehicle.id}-${vehicle.color}`;

  const content =
    vehicle.color === "police" ? (
      <PoliceCruiserSvg gradId={gradId} sirenActive={sirenActive} />
    ) : vehicle.length === 3 ? (
      <TruckSvg color={vehicle.color} gradId={gradId} />
    ) : (
      <SedanSvg color={vehicle.color} gradId={gradId} />
    );

  return (
    <svg
      viewBox={viewBox}
      className="h-full w-full drop-shadow-[0_4px_8px_rgba(2,6,23,0.55)]"
      aria-hidden="true"
      focusable="false"
    >
      {isHorizontal ? (
        content
      ) : (
        <g transform={`translate(${canonicalHeight}, 0) rotate(90)`}>{content}</g>
      )}
    </svg>
  );
}
