/** 글자색을 결정하기 위해 빌드 시 이미지 밝기를 측정한다. */
import path from 'node:path';
import fs from 'node:fs';
import sharp from 'sharp';

export type ImageTextMode = 'on-dark' | 'on-light';

/** 파일 경로와 수정 시각을 기준으로 측정값을 저장한다. */
const lumCache = new Map<string, { mtimeMs: number; lum: number | null }>();

interface Region {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** 홈은 중앙, 다른 페이지는 글자가 있는 영역을 측정한다. */
const REGIONS: Record<'hero' | 'stage', Region> = {
  hero: { left: 0.25, top: 0.28, width: 0.5, height: 0.37 },
  stage: { left: 0.2, top: 0.52, width: 0.6, height: 0.42 },
};

/** 글자 영역의 밝기 중앙값을 0~255 범위로 구한다. */
export async function sampleImageLuminance(
  src: string | undefined,
  zone: keyof typeof REGIONS = 'hero',
): Promise<number | null> {
  if (!src || /^https?:\/\//.test(src)) return null;
  const r = REGIONS[zone];
  try {
    const file = src.startsWith('/')
      ? path.join(process.cwd(), 'public', src)
      : path.resolve(process.cwd(), src);
    const { mtimeMs } = fs.statSync(file);
    const key = `${file}:${zone}`;
    const hit = lumCache.get(key);
    if (hit && hit.mtimeMs === mtimeMs) return hit.lum;
    const img = sharp(file);
    const meta = await img.metadata();
    const w = meta.width ?? 0;
    const h = meta.height ?? 0;
    let lum: number | null = null;
    if (w && h) {
      // 64×48로 줄인 뒤 필요한 영역만 추출한다.
      const { data } = await img
        .resize(64, 48, { fit: 'fill' })
        .removeAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      const x0 = Math.floor(64 * r.left);
      const y0 = Math.floor(48 * r.top);
      const rw = Math.max(1, Math.floor(64 * r.width));
      const rh = Math.max(1, Math.floor(48 * r.height));
      const lums: number[] = [];
      for (let y = y0; y < y0 + rh; y++) {
        for (let x = x0; x < x0 + rw; x++) {
          const i = (y * 64 + x) * 3;
          lums.push(0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]);
        }
      }
      lums.sort((a, b) => a - b);
      lum = lums[Math.floor(lums.length / 2)];
    }
    lumCache.set(key, { mtimeMs, lum });
    return lum;
  } catch {
    return null;
  }
}

export interface ImageTreatment {
  /** 밝은 테마의 글자색과 마스크 강도 */
  mode: ImageTextMode;
  scrim: number;
  /** 어두운 테마에서는 마스크로 배경 밝기를 낮춘다. */
  scrimDark: number;
}

/** 측정값과 글자색 선택 결과 */
export interface ImgModeResult {
  imgMode: ImageTextMode | null;
  imgScrim: number;
  imgScrimDark: number;
}

/** 배경 이미지와 수동 설정으로 글자색과 마스크 강도를 계산한다. */
export async function resolveImgMode(
  background: string | undefined,
  textMode: string | undefined,
  zone: 'hero' | 'stage' = 'hero',
): Promise<ImgModeResult> {
  const treatment = imageTreatment(await sampleImageLuminance(background, zone));
  const manual = textMode === 'on-dark' || textMode === 'on-light' ? textMode : null;
  return {
    imgMode: manual ?? treatment?.mode ?? null,
    imgScrim: treatment?.scrim ?? 0.35,
    imgScrimDark: treatment?.scrimDark ?? 0.45,
  };
}

/** 밝기 중앙값으로 두 테마의 보정 방법을 정한다. */
export function imageTreatment(lum: number | null): ImageTreatment | null {
  if (lum == null) return null;
  // 밝은 테마는 원본 명암을 살린다.
  const mode: ImageTextMode = lum < 128 ? 'on-dark' : 'on-light';
  const s = mode === 'on-dark' ? (lum - 50) / 160 : (205 - lum) / 160;
  const scrim = Math.min(0.55, Math.max(0.15, Math.round(s * 100) / 100));
  // 어두운 테마에서는 밝은 이미지도 충분히 어둡게 한다.
  const sd = lum <= 85 ? 0.45 : 1 - (85 - 18) / (lum - 18);
  const scrimDark = Math.round(Math.min(0.68, Math.max(0.45, sd)) * 100) / 100;
  return { mode, scrim, scrimDark };
}
