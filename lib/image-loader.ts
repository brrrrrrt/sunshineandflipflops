/**
 * next/image loader for hosting without an image optimizer (Cloudflare Workers).
 * Photos in /public/assets have a small WebP copy in /public/assets/w800;
 * photos uploaded in the Studio are already downscaled to 1600px before upload,
 * so they are served as they are.
 */
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  const local = /^\/assets\/([\w-]+)\.jpg$/.exec(src);
  if (local && width <= 1080) return `/assets/w800/${local[1]}.webp?w=${width}`;
  return `${src}${src.includes('?') ? '&' : '?'}w=${width}`;
}
