/** 빌드할 때 공개 이미지의 최적화 버전을 찾는다. */
import manifest from '../generated/optimized-images.json';

export function optImage(src: string): string {
  if (!src.startsWith('/')) return src;
  return (manifest as Record<string, string>)[src] ?? src;
}
