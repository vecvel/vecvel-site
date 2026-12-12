// Home hero illustration: a fan of frosted app tiles bursting out from behind
// a device that shows the Vecvel mountain, in graphite and silver with
// airbrushed shadows and film grain. Pure SVG, no images. The whole drawing
// fits inside its frame, and the grain sits on the shapes only, so nothing
// ends in a hard edge.

import type { IconType } from "react-icons";

type Glyph = "circle" | "bars" | "wave" | "grid" | "dot";

// Outer tiles are fainter, so the fan fades out towards its edges instead of
// ending in a cut.
const TILES: { angle: number; glyph: Glyph; opacity: number }[] = [
  { angle: -62, glyph: "circle", opacity: 0.4 },
  { angle: -44, glyph: "bars", opacity: 0.6 },
  { angle: -26, glyph: "wave", opacity: 0.75 },
  { angle: 18, glyph: "grid", opacity: 0.75 },
  { angle: 38, glyph: "dot", opacity: 0.6 },
  { angle: 58, glyph: "bars", opacity: 0.4 },
];

const RAYS = [
  -170, -150, -128, -110, -92, -74, -55, -38, -20, -4, 12, 140, 160,
];

function TileGlyph({ glyph }: { glyph: Glyph }) {
  switch (glyph) {
    case "circle":
      return <circle cx={48} cy={48} r={22} />;
    case "dot":
      return (
        <>
          <circle cx={34} cy={36} r={8} />
          <rect x={22} y={56} width={52} height={26} rx={8} />
        </>
      );
    case "bars":
      return (
        <>
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              x={20}
              y={28 + i * 16}
              width={56 - i * 14}
              height={8}
              rx={4}
            />
          ))}
        </>
      );
    case "wave":
      return <path d="M18 66c10-22 20-22 30 0s20 22 30 0v30H18z" />;
    case "grid":
      return (
        <>
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={20 + (i % 2) * 30}
              y={22 + Math.floor(i / 2) * 30}
              width={24}
              height={24}
              rx={7}
            />
          ))}
        </>
      );
  }
}

// Platform icons flung out from the burst like shards: loose in the
// background at different sizes and angles, the far ones blurred and faint.
const SHARDS: {
  x: number;
  y: number;
  size: number;
  angle: number;
  opacity: number;
  blur?: boolean;
}[] = [
  { x: 150, y: 20, size: 34, angle: -16, opacity: 0.42 },
  { x: 236, y: -34, size: 22, angle: 14, opacity: 0.3, blur: true },
  { x: 438, y: -12, size: 30, angle: 18, opacity: 0.4 },
  { x: 540, y: 128, size: 38, angle: -12, opacity: 0.46 },
  { x: 512, y: 300, size: 24, angle: 22, opacity: 0.28, blur: true },
  { x: 92, y: 250, size: 28, angle: 10, opacity: 0.3, blur: true },
];

/** `icons` are the platform icons to scatter around the burst. */
export function HeroArt({
  className,
  icons = [],
}: {
  className?: string;
  icons?: IconType[];
}) {
  return (
    <svg
      viewBox="0 -60 580 430"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="hero-tile" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f1f1f0" stopOpacity=".95" />
          <stop offset=".55" stopColor="#c9c9c8" stopOpacity=".55" />
          <stop offset="1" stopColor="#949493" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hero-glyph" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#626261" />
          <stop offset="1" stopColor="#2f2f2e" />
        </linearGradient>
        <linearGradient id="hero-ray" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity=".5" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hero-sheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".06" />
          <stop offset=".7" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="hero-glow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#ededec" stopOpacity=".45" />
          <stop offset="1" stopColor="#ededec" stopOpacity="0" />
        </radialGradient>
        <filter id="hero-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <filter id="hero-softer" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter
          id="hero-grain"
          filterUnits="userSpaceOnUse"
          x="0"
          y="-60"
          width="580"
          height="430"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="2.4"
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

      <g filter="url(#hero-grain)">
        <circle cx="300" cy="185" r="200" fill="url(#hero-glow)" />

        <g transform="translate(300 185)">
          {RAYS.map((angle, i) => (
            <rect
              key={angle}
              x={30}
              y={-0.6}
              width={150 + ((i * 53) % 90)}
              height={1.2}
              fill="url(#hero-ray)"
              transform={`rotate(${angle})`}
            />
          ))}
        </g>

        <g transform="translate(292 350)">
          {TILES.map((tile) => {
            return (
              <g
                key={tile.angle}
                transform={`rotate(${tile.angle}) translate(-48 -270)`}
                opacity={tile.opacity}
              >
                <rect
                  x={4}
                  y={14}
                  width={96}
                  height={150}
                  rx={24}
                  fill="#000"
                  opacity=".14"
                  filter="url(#hero-soft)"
                />
                <rect width={96} height={150} rx={24} fill="url(#hero-tile)" />
                <rect
                  width={96}
                  height={150}
                  rx={24}
                  fill="none"
                  stroke="#fff"
                  strokeOpacity=".35"
                />
                <ellipse
                  cx={48}
                  cy={60}
                  rx={26}
                  ry={18}
                  fill="url(#hero-glyph)"
                  opacity=".9"
                  filter="url(#hero-softer)"
                />
                <g fill="url(#hero-glyph)" opacity=".85">
                  <TileGlyph glyph={tile.glyph} />
                </g>
              </g>
            );
          })}
        </g>

        {icons.length > 0 &&
          SHARDS.map((shard, i) => {
            const Icon = icons[i % icons.length];
            return (
              <g
                key={`${shard.x}-${shard.y}`}
                transform={`translate(${shard.x} ${shard.y}) rotate(${shard.angle})`}
                opacity={shard.opacity}
                filter={shard.blur ? "url(#hero-softer)" : undefined}
              >
                <Icon
                  x={-shard.size / 2}
                  y={-shard.size / 2}
                  size={shard.size}
                  fill="#ededec"
                />
              </g>
            );
          })}

        <g transform="translate(250 110) rotate(-8)">
          <rect
            x={6}
            y={18}
            width={128}
            height={196}
            rx={30}
            fill="#000"
            opacity=".22"
            filter="url(#hero-soft)"
          />
          <rect width={128} height={196} rx={30} fill="#f5f5f4" />
          <rect
            x={10}
            y={10}
            width={108}
            height={176}
            rx={22}
            fill="url(#hero-glyph)"
          />
          <circle cx={64} cy={80} r={30} fill="#f5f5f4" />
          <path d="M47 92 58 71l6 10.5 4.6-7.5L81 92z" fill="#212120" />
          <rect
            x={30}
            y={128}
            width={68}
            height={8}
            rx={4}
            fill="#f5f5f4"
            opacity=".85"
          />
          <rect
            x={40}
            y={144}
            width={48}
            height={6}
            rx={3}
            fill="#f5f5f4"
            opacity=".45"
          />
          <rect
            x={10}
            y={10}
            width={108}
            height={176}
            rx={22}
            fill="url(#hero-sheen)"
          />
        </g>

        <circle cx="214" cy="74" r="7" fill="#ededec" opacity=".85" />
        <circle cx="446" cy="264" r="4" fill="#ededec" opacity=".6" />
        <circle
          cx="430"
          cy="88"
          r="10"
          fill="none"
          stroke="#ededec"
          strokeOpacity=".5"
        />
      </g>
    </svg>
  );
}
