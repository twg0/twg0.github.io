/** 현재 프로필의 모든 글에서 필수 항목, 날짜, 자료형, 표지 경로를 검사해 배포 전에 오류를 찾는다. */
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

const root = process.cwd();
const profileDir = process.env.SITE_PROFILE_DIR
  ? path.resolve(process.env.SITE_PROFILE_DIR)
  : fs.existsSync(path.join(root, 'personal', 'site.ts'))
    ? path.join(root, 'personal')
    : path.join(root, 'src', 'profiles', 'showcase');

const postsDir = path.join(profileDir, 'posts');

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.name.endsWith('.md')) yield p;
  }
}

function checkPost(file) {
  const rel = path.relative(postsDir, file);
  const errors = [];
  const text = fs.readFileSync(file, 'utf8');
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return [`${rel}: frontmatter 블록이 없습니다`];
  let fm;
  try {
    fm = parse(m[1]);
  } catch (e) {
    return [`${rel}: frontmatter YAML YAML 구문 오류:${e.message.split('\n')[0]}`];
  }
  if (!fm || typeof fm !== 'object') return [`${rel}: frontmatter 키와 값의 쌍이 아닙니다`];

  for (const key of ['title', 'description', 'category']) {
    if (typeof fm[key] !== 'string' || !fm[key].trim()) errors.push(`${rel}: ${key} 값이 없거나 빈 문자열 또는 문자열이 아닌 값입니다`);
  }
  if (!fm.pubDate || Number.isNaN(Date.parse(fm.pubDate instanceof Date ? fm.pubDate.toISOString() : String(fm.pubDate)))) {
    errors.push(`${rel}: pubDate 날짜 형식 오류(입력값 ${JSON.stringify(fm.pubDate)})`);
  }
  if (fm.updatedDate !== undefined && Number.isNaN(Date.parse(String(fm.updatedDate)))) {
    errors.push(`${rel}: updatedDate 날짜 형식 오류`);
  }
  if (fm.draft !== undefined && typeof fm.draft !== 'boolean') {
    errors.push(`${rel}: draft 논리값 true/false만 허용합니다(입력값 ${JSON.stringify(fm.draft)}, 철자를 확인하세요)`);
  }
  if (fm.featured !== undefined && typeof fm.featured !== 'boolean') {
    errors.push(`${rel}: featured 논리값이 필요합니다`);
  }
  if (fm.tags !== undefined && (!Array.isArray(fm.tags) || fm.tags.some((t) => typeof t !== 'string'))) {
    errors.push(`${rel}: tags 문자열 배열이 필요합니다`);
  }
  if (fm.cover !== undefined) {
    if (typeof fm.cover !== 'string' || !fm.cover.trim()) {
      errors.push(`${rel}: cover 경로 문자열이 필요합니다`);
    } else if (!/^https?:\/\//.test(fm.cover)) {
      const abs = fm.cover.startsWith('/')
        ? path.join(profileDir, 'images', fm.cover.replace(/^\/images\//, ''))
        : path.resolve(path.dirname(file), fm.cover);
      if (!fs.existsSync(abs)) errors.push(`${rel}: cover 파일이 없습니다:${fm.cover}`);
    }
  }
  return errors;
}

const files = fs.existsSync(postsDir) ? [...walk(postsDir)] : [];
const all = files.flatMap(checkPost);
if (all.length) {
  console.error(`frontmatter 검사 실패(${all.length}건):\n`);
  for (const e of all) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log(`frontmatter 검사 통과: 글 ${files.length}편(${path.basename(profileDir)})`);
