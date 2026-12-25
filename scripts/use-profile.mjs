/** 활성 프로필과 공개 이미지 폴더를 현재 프로필에 연결한다. */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
// 환경 변수, 개인 폴더, 기본 프로필 순으로 찾는다.
const conventional = path.join(root, 'personal');
const repositoryProfile = path.join(root, 'src/profiles/personal');
const profileDir = process.env.SITE_PROFILE_DIR
  ? path.resolve(process.env.SITE_PROFILE_DIR)
  : fs.existsSync(path.join(repositoryProfile, 'site.ts'))
    ? repositoryProfile
  : fs.existsSync(path.join(conventional, 'site.ts'))
    ? conventional
    : path.join(root, 'src/profiles/showcase');

// 필수 파일 누락 시 해결 방법을 안내한다.
for (const required of ['site.ts', 'links.ts', 'posts']) {
  if (!fs.existsSync(path.join(profileDir, required))) {
    console.error(`[profile] 프로필 폴더에 필요한 항목이 없습니다 ${required}: ${profileDir}`);
    console.error('[profile] 다음 명령으로 프로필을 만드세요: node scripts/new-profile.mjs <대상 폴더>');
    process.exit(1);
  }
}

const sleep = (ms) => Atomics.wait(new Int32Array(1), 0, 0, ms);

/** 연결 대상 검증 */
function linkPointsTo(target, linkPath) {
  try {
    return path.resolve(path.dirname(linkPath), fs.readlinkSync(linkPath)) === target;
  } catch {
    return false;
  }
}

/** 올바른 연결은 재사용하고 실제 폴더는 보호한다. 연결 변경 여부를 반환한다. */
function linkDir(target, linkPath) {
  if (linkPointsTo(target, linkPath)) return false;
  const st = fs.lstatSync(linkPath, { throwIfNoEntry: false });
  if (st) {
    if (st.isSymbolicLink()) {
      fs.unlinkSync(linkPath);
    } else {
      console.error(`[profile] ${linkPath} 실제 폴더가 이미 있습니다. 먼저 내용을 확인한 뒤 직접 옮겨 주세요`);
      process.exit(1);
    }
  }
  for (let attempt = 1; ; attempt++) {
    try {
      fs.symlinkSync(target, linkPath, 'junction');
      break;
    } catch (e) {
      if (linkPointsTo(target, linkPath)) return false; // 다른 프로세스가 만든 연결도 대상이 맞으면 사용한다.
      if (attempt >= 2) throw e;
      sleep(150);
    }
  }
  if (!linkPointsTo(target, linkPath)) {
    console.error(`[profile] ${linkPath} 연결 확인 실패. 경로를 직접 확인하세요`);
    process.exit(1);
  }
  return true;
}

/** 이미지가 없으면 빈 폴더에 연결한다. */
const imagesDir = fs.existsSync(path.join(profileDir, 'images'))
  ? path.join(profileDir, 'images')
  : path.join(root, 'node_modules', '.profile-empty-images');
fs.mkdirSync(imagesDir, { recursive: true });

const relinkedActive = linkDir(profileDir, path.join(root, 'src/profiles/active'));
const relinkedImages = linkDir(imagesDir, path.join(root, 'public/images'));
const relinked = relinkedActive || relinkedImages;

// 이전 프로필의 글과 이미지 참조가 남지 않도록 프로필 전환 시 콘텐츠 캐시를 비운다.
if (relinked) {
  for (const f of ['data-store.json', 'content-assets.mjs', 'content-modules.mjs']) {
    fs.rmSync(path.join(root, '.astro', f), { force: true });
  }
  console.log('[profile] 프로필이 변경되어 캐시를 비웠습니다(다음 실행 시 전체 동기화)');
}

const isShowcase = profileDir === path.join(root, 'src/profiles/showcase');
console.log(
  `[profile] 현재 프로필: ${isShowcase ? 'showcase(기본 예시)' : profileDir}${!isShowcase && !process.env.SITE_PROFILE_DIR ? '(기본 위치 personal/ 자동 감지)' : ''}`,
);
