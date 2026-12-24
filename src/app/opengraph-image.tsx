import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { cv } from "@/content/cv";

// Link preview (Facebook, LinkedIn, Slack, X…): the home hero in small, the
// graphite field with its grid, the name and the role.

export const alt = `${cv.profile.name} — ${cv.profile.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// sRGB values of --field, --field-bright and the field's line from globals.css
// (next/og does not resolve CSS variables or oklch()).
const color = {
  field: "#0d0f15",
  fieldBright: "#1d222a",
  line: "rgba(255,255,255,0.18)",
  text: "#ffffff",
  quiet: "rgba(255,255,255,0.78)",
  chip: "#090b10",
};

const STACK = ["React", "Next.js", "NestJS", "PostgreSQL", "Redis"];
const GRID_LINES = [0, 1, 2, 3];

const asset = (...path: string[]) => readFile(join(process.cwd(), ...path));

export default async function OpengraphImage() {
  const { profile } = cv;
  // The site's display face ships as WOFF2 only, which next/og cannot read: Geist stands in.
  const [medium, avatar] = await Promise.all([
    asset("assets/fonts/Geist-Medium.ttf"),
    profile.avatar ? asset("public", profile.avatar) : undefined,
  ]);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        padding: 64,
        background: `linear-gradient(90deg, ${color.field}, ${color.fieldBright})`,
        color: color.text,
        fontFamily: "Geist",
      }}
    >
      {GRID_LINES.map((i) => (
        <div
          key={`v${i}`}
          style={{
            position: "absolute",
            top: 64,
            bottom: 64,
            left: 64 + (i * (size.width - 128)) / 3,
            width: 1,
            background: color.line,
          }}
        />
      ))}
      {GRID_LINES.map((i) => (
        <div
          key={`h${i}`}
          style={{
            position: "absolute",
            left: 64,
            right: 64,
            top: 64 + (i * (size.height - 128)) / 3,
            height: 1,
            background: color.line,
          }}
        />
      ))}

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 28,
        }}
      >
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 1, color: color.quiet }}>
          {STACK.join("  /  ").toUpperCase()}
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 30, color: color.quiet }}>{profile.title}</div>
            <div
              style={{
                display: "flex",
                marginTop: 12,
                fontSize: 104,
                letterSpacing: -5,
                lineHeight: 0.95,
              }}
            >
              {profile.name.toUpperCase()}
            </div>
          </div>

          {avatar && (
            <div style={{ display: "flex", padding: 10, background: color.chip }}>
              <img
                src={`data:image/png;base64,${avatar.toString("base64")}`}
                width={180}
                height={180}
                alt=""
                style={{ objectFit: "cover" }}
              />
            </div>
          )}
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [{ name: "Geist", data: medium, weight: 500, style: "normal" }],
    },
  );
}
