import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Legacy homepage tabs (/?section=projects and so on). Handled here rather than by reading searchParams in
      // app/page.tsx, which made the homepage render on every request and kept its tab from being prefetched.
      {
        source: "/",
        has: [{ type: "query", key: "section", value: "(?<section>projects|experience|writing|lifestyle)" }],
        destination: "/:section",
        permanent: false,
      },
      { source: "/writing/subtiles-2", destination: "/writing/jane-street-puzzle-february-2026", permanent: true },
      { source: "/writing/shut-the-box", destination: "/writing/jane-street-puzzle-november-2025", permanent: true },
      // Travla was merged into Travlah! on 30 November 2026; section anchors are preserved.
      // The local calendar assistant was removed on 30 November 2026 as a duplicate of Please Help Me.
      { source: "/projects/local-calendar-assistant", destination: "/projects/please-help-me", permanent: true },
      { source: "/projects/travla", destination: "/projects/travlah", permanent: true },
      { source: "/projects/systematic-portfolio", destination: "/projects", permanent: true },
      { source: "/writing/what-would-we-still-want-to-make", destination: "/writing/amodeis-experience-machine", permanent: true },
    ];
  },
  // No experimental.scrollRestoration: it only affects the Pages Router. Back/forward uses the
  // browser's native restoration and the home position comes from scroll-memory.tsx.
};

export default nextConfig;
