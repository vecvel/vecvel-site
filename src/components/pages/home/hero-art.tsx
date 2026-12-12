// Home hero illustration: a fan of frosted app tiles bursting out from behind
// a device that shows the Vecvel mountain, in graphite and silver with
// airbrushed shadows and film grain. Pure SVG, no images. The hero fades it
// out towards every edge, so it reads as background and never ends in a cut.

type Glyph = "circle" | "bars" | "wave" | "grid" | "dot";

const TILES: { angle: number; glyph: Glyph }[] = [
  { angle: -62, glyph: "circle" },
  { angle: -44, glyph: "bars" },
  { angle: -26, glyph: "wave" },
  { angle: 18, glyph: "grid" },
  { angle: 38, glyph: "dot" },
  { angle: 58, glyph: "bars" },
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

export function HeroArt({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 -30 580 440"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="hero-tile" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef0f3" stopOpacity=".95" />
          <stop offset=".55" stopColor="#c3c7ce" stopOpacity=".55" />
          <stop offset="1" stopColor="#8c929b" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hero-glyph" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5b6068" />
          <stop offset="1" stopColor="#2a2d32" />
        </linearGradient>
        <linearGradient id="hero-ray" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity=".5" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="hero-glow" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#e9ecf0" stopOpacity=".45" />
          <stop offset="1" stopColor="#e9ecf0" stopOpacity="0" />
        </radialGradient>
        <filter id="hero-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id="hero-softer" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id="hero-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".85"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .9 0" />
        </filter>
      </defs>

      <g>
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
          {TILES.map((tile) => (
            <g
              key={tile.angle}
              transform={`rotate(${tile.angle}) translate(-48 -270)`}
            >
              <rect
                x={4}
                y={14}
                width={96}
                height={150}
                rx={24}
                fill="#000"
                opacity=".35"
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
          ))}
        </g>

        <g transform="translate(250 110) rotate(-8)">
          <rect
            x={6}
            y={18}
            width={128}
            height={196}
            rx={30}
            fill="#000"
            opacity=".55"
            filter="url(#hero-soft)"
          />
          <rect width={128} height={196} rx={30} fill="#f3f4f6" />
          <rect
            x={10}
            y={10}
            width={108}
            height={176}
            rx={22}
            fill="url(#hero-glyph)"
          />
          <circle cx={64} cy={80} r={30} fill="#f3f4f6" />
          <path d="M47 92 58 71l6 10.5 4.6-7.5L81 92z" fill="#1d1f23" />
          <rect
            x={30}
            y={128}
            width={68}
            height={8}
            rx={4}
            fill="#f3f4f6"
            opacity=".85"
          />
          <rect
            x={40}
            y={144}
            width={48}
            height={6}
            rx={3}
            fill="#f3f4f6"
            opacity=".45"
          />
          <rect
            x={10}
            y={10}
            width={108}
            height={90}
            rx={22}
            fill="#fff"
            opacity=".07"
          />
        </g>

        <circle cx="214" cy="74" r="7" fill="#e9ecf0" opacity=".85" />
        <circle cx="446" cy="264" r="4" fill="#e9ecf0" opacity=".6" />
        <circle
          cx="430"
          cy="88"
          r="10"
          fill="none"
          stroke="#e9ecf0"
          strokeOpacity=".5"
        />

        <rect
          x="-40"
          y="-80"
          width="640"
          height="500"
          filter="url(#hero-grain)"
          opacity=".35"
          style={{ mixBlendMode: "overlay" }}
        />
      </g>
    </svg>
  );
}
