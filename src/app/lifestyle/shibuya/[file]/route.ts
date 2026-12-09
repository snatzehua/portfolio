import { shibuyaSvg, type Frame, type Light } from "@/components/lifestyle-journeys/shibuya-city";

/* The Japan chapter's drawn city (see shibuya-city.ts), prerendered at build time as four static SVGs. */

export const dynamic = "force-static";
export const dynamicParams = false;

const files: Record<string, [Light, Frame]> = {
  "dusk-wide.svg": ["dusk", "wide"],
  "night-wide.svg": ["night", "wide"],
  "dusk-tall.svg": ["dusk", "tall"],
  "night-tall.svg": ["night", "tall"],
};

export function generateStaticParams() {
  return Object.keys(files).map((file) => ({ file }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const found = files[(await params).file];
  if (!found) return new Response("Not found", { status: 404 });
  return new Response(shibuyaSvg(...found), { headers: { "Content-Type": "image/svg+xml; charset=utf-8" } });
}
