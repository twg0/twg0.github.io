/** Google Fonts의 CSS와 WOFF2 파일을 내려받아 public/fonts에서 직접 제공한다. */
import fs from 'node:fs';
import path from 'node:path';

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

/** 별칭별 Google 글꼴 매개변수와 출력 폴더 */
const FAMILIES = [
  ['TL Display', 'Playfair+Display:ital,wght@0,500;0,600;0,700;1,500', 'tl-display'],
  ['TL UI', 'Inter:wght@400;500;600', 'tl-ui'],
  ['TL Mono', 'JetBrains+Mono:wght@400;500', 'tl-mono'],
  ['TL Sans', 'Noto+Sans+SC:wght@400;500;700', 'tl-sans'],
  ['TL Serif', 'Noto+Serif+SC:wght@600;700', 'tl-serif'],
];

const OUT = path.join(process.cwd(), 'public', 'fonts');
const CONCURRENCY = 8;

const fetchText = async (url) => {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
};

/** CSS에서 글꼴 선언을 추출한다. 이름이 없는 문자 범위에는 순번을 쓴다. */
function parseFaces(css) {
  const faces = [];
  const re = /(?:\/\* \[?([\w-]+)]? \*\/\s*)?@font-face \{([^}]+)}/g;
  let i = 0;
  for (const m of css.matchAll(re)) {
    const body = m[2];
    const pick = (k) => body.match(new RegExp(`${k}: ([^;]+);`))?.[1].trim();
    const src = body.match(/src: url\(([^)]+)\)/)?.[1];
    faces.push({
      subset: m[1] ?? String(i),
      style: pick('font-style'),
      weight: pick('font-weight'),
      range: pick('unicode-range'),
      url: src,
    });
    i++;
  }
  return faces;
}

async function main() {
  const jobs = []; // { url, file }
  const cssOut = [
    '/* scripts/fetch-fonts.mjs가 생성한 자체 호스팅 글꼴. 같은 이름의 로컬 글꼴과 충돌하지 않도록 별칭을 사용한다. 직접 수정하지 않는다. */',
  ];

  for (const [alias, familyParam, dir] of FAMILIES) {
    const css = await fetchText(
      `https://fonts.googleapis.com/css2?family=${familyParam}&display=swap`,
    );
    const faces = parseFaces(css);
    if (!faces.length) throw new Error(`찾을 수 없는 선언 @font-face: ${familyParam}`);
    const targetDir = path.join(OUT, dir);
    fs.mkdirSync(targetDir, { recursive: true });

    for (const face of faces) {
      const file = `${face.subset}-${face.weight}${face.style === 'italic' ? 'i' : ''}.woff2`;
      jobs.push({ url: face.url, file: path.join(targetDir, file) });
      cssOut.push(`/* ${alias} ${face.weight}${face.style === 'italic' ? ' italic' : ''} [${face.subset}] */
@font-face {
  font-family: '${alias}';
  font-style: ${face.style};
  font-weight: ${face.weight};
  font-display: swap;
  src: url(./${dir}/${file}) format('woff2');
  unicode-range: ${face.range};
}`);
    }
    console.log(`${alias}: ${faces.length} 개 문자 범위`);
  }

  let done = 0;
  const worker = async () => {
    while (jobs.length) {
      const job = jobs.shift();
      if (fs.existsSync(job.file)) {
        done++;
        continue;
      }
      const res = await fetch(job.url, { headers: { 'User-Agent': UA } });
      if (!res.ok) throw new Error(`${res.status} ${job.url}`);
      fs.writeFileSync(job.file, Buffer.from(await res.arrayBuffer()));
      done++;
      if (done % 50 === 0) console.log(`다운로드 ${done}개…`);
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  fs.writeFileSync(path.join(OUT, 'fonts.css'), cssOut.join('\n\n') + '\n');
  console.log(`완료: WOFF2 파일 ${done}개를 public/fonts/에 저장하고 fonts.css 생성`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
