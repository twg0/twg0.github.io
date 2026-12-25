/** public/images의 PNG와 JPEG 파일을 WebP로 변환하고 목록을 작성한다. */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const IMAGES_DIR = path.join(ROOT, 'public', 'images');
const MANIFEST = path.join(ROOT, 'src', 'generated', 'optimized-images.json');
const MIN_BYTES = 150 * 1024;
const MAX_WIDTH = 2400;
const QUALITY = 82;

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(p);
    else if (/\.(png|jpe?g)$/i.test(entry.name)) yield p;
  }
}

async function main() {
  const manifest = {};
  if (!fs.existsSync(IMAGES_DIR)) {
    fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
    fs.writeFileSync(MANIFEST, '{}\n');
    return;
  }
  let made = 0;
  for (const file of walk(IMAGES_DIR)) {
    const stat = fs.statSync(file);
    const webp = file.replace(/\.(png|jpe?g)$/i, '.webp');
    if (stat.size < MIN_BYTES) continue;
    if (
      fs.existsSync(webp) &&
      fs.statSync(webp).mtimeMs >= stat.mtimeMs &&
      fs.statSync(webp).size > 0
    ) {
      // 최신 파일도 목록에 포함한다.
    } else {
      const img = sharp(file).rotate(); // EXIF 방향을 반영한다.
      const meta = await img.metadata();
      if (meta.width > MAX_WIDTH) img.resize({ width: MAX_WIDTH });
      await img.webp({ quality: QUALITY }).toFile(webp);
      made++;
      console.log(
        `[images] ${path.basename(file)} ${(stat.size / 1024).toFixed(0)}KB → ${(fs.statSync(webp).size / 1024).toFixed(0)}KB`,
      );
    }
    const pub = '/' + path.relative(path.join(ROOT, 'public'), file).split(path.sep).join('/');
    manifest[pub] = pub.replace(/\.(png|jpe?g)$/i, '.webp');
  }
  fs.mkdirSync(path.dirname(MANIFEST), { recursive: true });
  fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 1) + '\n');
  console.log(`[images] 이미지 목록 ${Object.keys(manifest).length}개, 새로 변환한 파일 ${made}개`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
