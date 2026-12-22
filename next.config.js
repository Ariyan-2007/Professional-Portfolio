/** @type {import('next').NextConfig} */

// CDN images are served directly; bundled raster images use Next optimization.
function mediaRemotePatterns() {
  const base = process.env.NEXT_PUBLIC_MEDIA_BASE_URL;
  if (!base) return [];
  try {
    const { protocol, hostname } = new URL(base);
    return [{ protocol: protocol.replace(":", ""), hostname }];
  } catch {
    return [];
  }
}

const nextConfig = {
  // Default (server) output — required for the /api/visit route handler
  // to run. Vercel deploys this as serverless functions automatically;
  // everything else on the site still renders to static HTML at build time.
  reactStrictMode: true,
  images: {
    formats: ["image/webp"],
    deviceSizes: [320, 480, 640, 768, 1024, 1280, 1920],
    imageSizes: [64, 96, 128, 180, 256],
    remotePatterns: mediaRemotePatterns(),
  },
};

module.exports = nextConfig;