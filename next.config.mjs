/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The Arena live-preview proxy serves the dev server from this origin;
  // Next blocks cross-origin /_next/* dev assets by default (403 → the
  // preview page never boots). Allow it explicitly.
  allowedDevOrigins: ["3000-ipazo26k7w8hbwhby3ea7.e2b.app"],
  // The character API reads characters/*.json via a dynamic
  // path.join(process.cwd(), …) that NFT cannot follow — force the kit
  // files into the serverless bundle so /api/characters works in prod.
  outputFileTracingIncludes: {
    "/api/characters/**": ["./characters/**"],
  },
};

export default nextConfig;
