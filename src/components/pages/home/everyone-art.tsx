// "Vecvel for everyone" illustration: a laptop full of apps, a phone showing
// the Vecvel mountain and a game controller tile, airbrushed and grainy like
// the hero art. A background element of its panel: the laptop and controller
// are faint so the drawing fades out towards its edges, and its colours come
// from .art-tone so it follows the light and dark themes.

const APP_SLOTS = [0, 1, 2, 3, 4, 5, 6, 7];

export function EveryoneArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="20 30 520 310"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="ev-tile" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--art-tile-a)" }} />
          <stop
            offset="1"
            style={{ stopColor: "var(--art-tile-b)", stopOpacity: 0.15 }}
          />
        </linearGradient>
        <linearGradient id="ev-glyph" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--art-glyph-a)" }} />
          <stop offset="1" style={{ stopColor: "var(--art-glyph-b)" }} />
        </linearGradient>
        <linearGradient id="ev-screen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#626261" />
          <stop offset="1" stopColor="#282827" />
        </linearGradient>
        <radialGradient id="ev-glow" cx=".5" cy=".5" r=".5">
          <stop
            offset="0"
            style={{ stopColor: "var(--art-glow)", stopOpacity: 0.9 }}
          />
          <stop
            offset="1"
            style={{ stopColor: "var(--art-glow)", stopOpacity: 0 }}
          />
        </radialGradient>
        <filter id="ev-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <filter id="ev-softer" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter
          id="ev-grain"
          filterUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="560"
          height="360"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".85"
            numOctaves="3"
            stitchTiles="stitch"
            result="noise"
          />
          <feColorMatrix in="noise" type="saturate" values="0" result="mono" />
          <feComponentTransfer in="mono" result="soft">
            <feFuncR type="linear" slope=".45" intercept=".275" />
            <feFuncG type="linear" slope=".45" intercept=".275" />
            <feFuncB type="linear" slope=".45" intercept=".275" />
          </feComponentTransfer>
          <feBlend
            in="soft"
            in2="SourceGraphic"
            mode="overlay"
            result="grainy"
          />
          <feComposite in="grainy" in2="SourceGraphic" operator="in" />
        </filter>
      </defs>

      <g filter="url(#ev-grain)">
        <ellipse cx="280" cy="175" rx="250" ry="165" fill="url(#ev-glow)" />

        <g fill="none" style={{ stroke: "var(--art-line)" }}>
          <ellipse cx="280" cy="180" rx="230" ry="120" />
          <ellipse cx="280" cy="180" rx="170" ry="86" strokeDasharray="2 6" />
        </g>

        {/* Laptop */}
        <g transform="translate(118 62)" opacity=".6">
          <rect
            x="10"
            y="30"
            width="300"
            height="200"
            rx="20"
            opacity=".1"
            filter="url(#ev-soft)"
            style={{ fill: "var(--art-shadow)" }}
          />
          <rect width="300" height="190" rx="18" fill="url(#ev-tile)" />
          <rect
            width="300"
            height="190"
            rx="18"
            fill="none"
            stroke="#fff"
            strokeOpacity=".5"
          />
          <rect
            x="14"
            y="14"
            width="272"
            height="162"
            rx="10"
            fill="url(#ev-glyph)"
            opacity=".1"
          />
          {APP_SLOTS.map((i) => (
            <g
              key={i}
              transform={`translate(${36 + (i % 4) * 60} ${34 + Math.floor(i / 4) * 64})`}
              opacity={i % 3 === 0 ? 0.85 : 0.55}
            >
              <rect
                width="44"
                height="44"
                rx="12"
                fill="url(#ev-glyph)"
                filter={i === 5 ? "url(#ev-softer)" : undefined}
              />
              <rect
                x="12"
                y="12"
                width="20"
                height="20"
                rx={i % 2 ? 10 : 5}
                opacity=".55"
                style={{ fill: "var(--art-tile-a)" }}
              />
            </g>
          ))}
          <path d="M-22 196h344l-14 18H-8z" fill="url(#ev-tile)" opacity=".9" />
        </g>

        {/* Game controller tile */}
        <g transform="translate(64 196) rotate(-12)" opacity=".45">
          <rect
            x="6"
            y="16"
            width="110"
            height="78"
            rx="24"
            opacity=".12"
            filter="url(#ev-soft)"
            style={{ fill: "var(--art-shadow)" }}
          />
          <rect width="110" height="78" rx="24" fill="url(#ev-tile)" />
          <rect
            width="110"
            height="78"
            rx="24"
            fill="none"
            stroke="#fff"
            strokeOpacity=".5"
          />
          <g fill="url(#ev-glyph)" opacity=".85">
            <rect x="22" y="35" width="26" height="8" rx="3" />
            <rect x="31" y="26" width="8" height="26" rx="3" />
            <circle cx="76" cy="31" r="6" />
            <circle cx="88" cy="45" r="6" />
          </g>
        </g>

        {/* Phone with the Vecvel mountain */}
        <g transform="translate(372 112) rotate(8)" opacity=".92">
          <rect
            x="6"
            y="18"
            width="104"
            height="180"
            rx="26"
            fill="#000"
            opacity=".14"
            filter="url(#ev-soft)"
          />
          <rect width="104" height="180" rx="26" fill="#f5f5f4" />
          <rect
            x="8"
            y="8"
            width="88"
            height="164"
            rx="19"
            fill="url(#ev-screen)"
          />
          <circle cx="52" cy="72" r="24" fill="#f5f5f4" />
          <path d="M38 82 47 65l5 8.5 3.7-6L66 82z" fill="#212120" />
          <rect
            x="26"
            y="114"
            width="52"
            height="7"
            rx="3.5"
            fill="#f5f5f4"
            opacity=".85"
          />
          <rect
            x="34"
            y="128"
            width="36"
            height="5"
            rx="2.5"
            fill="#f5f5f4"
            opacity=".45"
          />
        </g>

        <g style={{ fill: "var(--art-line-strong)" }}>
          <circle cx="96" cy="88" r="6" />
          <circle cx="492" cy="76" r="4" />
          <circle cx="470" cy="318" r="5" />
        </g>
      </g>
    </svg>
  );
}
