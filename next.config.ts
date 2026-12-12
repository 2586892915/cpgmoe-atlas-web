import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  async redirects() {
    return [
      { source: "/atlas", destination: "/explore?tab=overview", permanent: false },
      { source: "/browser", destination: "/explore?tab=gene", permanent: false },
      { source: "/genome", destination: "/explore?tab=gene", permanent: false },
      { source: "/tissues", destination: "/explore?tab=tissues", permanent: false },
      { source: "/tissues/:id", destination: "/explore?tab=tissues&tissue=:id", permanent: false },
      { source: "/groups", destination: "/explore?tab=tissues", permanent: false },
      { source: "/groups/:id", destination: "/explore?tab=tissues&group=:id", permanent: false },
      { source: "/cell-types/:id", destination: "/explore?tab=tissues", permanent: false },
      { source: "/compare", destination: "/tools", permanent: false },
      { source: "/datasets", destination: "/explore?tab=tissues", permanent: false },
      { source: "/datasets/:id", destination: "/explore?tab=tissues", permanent: false },
      { source: "/variants", destination: "/explore?tab=gene", permanent: false },
      { source: "/variants/:rsid", destination: "/explore?tab=gene", permanent: false },
      { source: "/methods", destination: "/docs#model", permanent: false },
      { source: "/help", destination: "/docs#start", permanent: false },
      { source: "/about", destination: "/docs#about", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        // Pre-computed atlas bins and section payloads never change per release.
        source: "/spatial/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/pilot/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
          },
        ],
      },
      {
        source: "/og.png",
        headers: [
          { key: "Cache-Control", value: "public, max-age=604800, immutable" },
        ],
      },
    ];
  },
};

export default nextConfig;
