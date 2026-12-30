import { ImageResponse } from "next/og";

// App icons for the installable web app (see src/app/manifest.ts).
// Same chat-bubble mark as src/app/icon.tsx, in larger sizes.
// "maskable-512" keeps the glyph inside the safe zone so Android can
// crop it to a circle / squircle without cutting the mark.
const SIZES: Record<string, { px: number; maskable: boolean }> = {
  "192": { px: 192, maskable: false },
  "512": { px: 512, maskable: false },
  "maskable-512": { px: 512, maskable: true },
};

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ size: string }> },
) {
  const { size } = await params;
  const cfg = SIZES[size];
  if (!cfg) return new Response("Not found", { status: 404 });

  const glyph = Math.round(cfg.px * (cfg.maskable ? 0.4 : 0.55));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#7c3aed",
          borderRadius: cfg.maskable ? 0 : Math.round(cfg.px * 0.19),
        }}
      >
        <svg
          width={glyph}
          height={glyph}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      </div>
    ),
    { width: cfg.px, height: cfg.px },
  );
}
