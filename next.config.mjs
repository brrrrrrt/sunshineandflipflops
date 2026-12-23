import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Printed QR codes. These four addresses are on paper, so they must always work.
// An extra word names the piece (/honeymoon/brochure) and shows up as the source
// in the Studio. Not permanent redirects, so where they lead can change later.
const qr = (path, to, source) => [
  { source: `/${path}`, destination: `${to}?utm_source=${source}&utm_medium=qr`, permanent: false },
  { source: `/${path}/:piece([a-z0-9-]{1,40})`, destination: `${to}?utm_source=${source}&utm_medium=qr&utm_content=:piece`, permanent: false },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // This project has its own lockfile; pin the tracing root to silence the
  // multi-lockfile workspace-root warning.
  outputFileTracingRoot: __dirname,
  async redirects() {
    return [
      ...qr('expo', '/call/honeymoon', 'expo'),
      ...qr('honeymoon', '/call/honeymoon', 'honeymoon'),
      ...qr('hi', '/call', 'business-card'),
    ];
  },
  // No image optimizer on Cloudflare: lib/image-loader.ts picks pre-made sizes.
  images: { loader: 'custom', loaderFile: './lib/image-loader.ts' },
};

export default nextConfig;
