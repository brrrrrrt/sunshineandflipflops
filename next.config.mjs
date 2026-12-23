import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // This project has its own lockfile; pin the tracing root to silence the
  // multi-lockfile workspace-root warning.
  outputFileTracingRoot: __dirname,
  // No image optimizer on Cloudflare: lib/image-loader.ts picks pre-made sizes.
  images: { loader: 'custom', loaderFile: './lib/image-loader.ts' },
};

export default nextConfig;
