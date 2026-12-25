/** node scripts/new-profile.mjs <대상 폴더>로 개인 프로필과 예시 글을 만든다. */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const target = process.argv[2] ?? 'personal';
const dest = path.resolve(target);
if (fs.existsSync(dest) && fs.readdirSync(dest).length > 0) {
  console.error(`대상 폴더가 비어 있지 않습니다: ${dest}`);
  process.exit(1);
}

const showcase = path.join(process.cwd(), 'src/profiles/showcase');
fs.mkdirSync(dest, { recursive: true });
fs.copyFileSync(path.join(showcase, 'site.ts'), path.join(dest, 'site.ts'));
fs.copyFileSync(path.join(showcase, 'links.ts'), path.join(dest, 'links.ts'));
fs.mkdirSync(path.join(dest, 'posts'));
fs.mkdirSync(path.join(dest, 'images'));

const templatePost = `---
title: '첫 번째 글'
description: '글 목록과 공유 카드에 표시할 한 줄 요약'
pubDate: ${new Date().toISOString().slice(0, 10)}
category: '수필'
tags: ['태그 하나', '태그 둘']
# 표지가 없으면 cover를 생략합니다. 세로 사진은 다음 설정을 추가할 수 있습니다. coverPosition: 'center 30%'
# cover: '/images/covers/example.png'
# coverAlt: '표지 설명'
draft: true
---

여기부터 본문을 작성하세요.

\`draft: true\`로 설정한 초안은 어디에도 표시되지 않습니다. \`false\`로 바꾸면 공개됩니다.

새 분류는 category에 새 이름을 입력하면 생깁니다.
아이콘과 색은 site.ts의 categoryMeta에 추가합니다(생략하면 기본 스타일 적용).
`;
fs.writeFileSync(path.join(dest, 'posts', '_템플릿.md'), templatePost);

// 템플릿 저장소의 원격 주소에서 소유자와 이름을 읽어 배포 설정에 넣는다.
let templateRepo = '사용자명/템플릿저장소';
try {
  const url = execSync('git config --get remote.origin.url', { encoding: 'utf-8' }).trim();
  const m = url.match(/[:/]([^/:]+\/[^/]+?)(?:\.git)?$/);
  if (m) templateRepo = m[1];
} catch {
  /* 원격 주소가 없으면 나중에 직접 입력한다. */
}
const deployYaml = `# 개인 저장소에 푸시하면 템플릿의 최신 main으로 전체 사이트를 빌드해 글과 설정을 검사합니다
# (배포는 Vercel에서 담당하고 빌드마다 최신 템플릿을 가져옵니다)
name: 빌드 검사

on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          path: data
      # ② 비공개 템플릿에는 읽기 전용 PAT가 필요합니다. 공개 후에는 token 줄을 삭제해도 됩니다.
      - uses: actions/checkout@v4
        with:
          repository: ${templateRepo}
          token: \${{ secrets.TEMPLATE_REPO_TOKEN }}
          path: site
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
          cache-dependency-path: site/package-lock.json
      - run: cd site && npm ci
      - name: 빌드(현재 저장소를 데이터 폴더로 사용)
        run: cd site && npm run build
        env:
          SITE_PROFILE_DIR: \${{ github.workspace }}/data
`;
const workflowDir = path.join(dest, '.github', 'workflows');
fs.mkdirSync(workflowDir, { recursive: true });
fs.writeFileSync(path.join(workflowDir, 'ci.yml'), deployYaml);

console.log(`프로필 기본 파일을 만들었습니다: ${dest}`);
console.log('');
console.log('다음 단계:');
console.log('  1. site.ts(사이트명, 작성자, 소개, 전환 패널, 분류 설정)와 links.ts를 수정합니다');
console.log('  2. _템플릿.md를 복사하고 이름을 바꿔 작성합니다. draft를 false로 바꾸면 공개됩니다');
console.log('  3. 프로필 사진과 표지는 images/에 넣고 /images/... 경로로 참조합니다');
if (path.dirname(dest) === process.cwd()) {
  console.log('  4. 이 폴더는 Git에서 제외되므로 별도 저장소에서 관리합니다:');
  console.log('     cd personal && git init && git remote add origin <개인 저장소 주소>');
  console.log('  5. dev/build 실행 시 personal/을 자동으로 찾아 환경 변수가 필요 없습니다');
} else {
  console.log(`  4. 미리 보기: SITE_PROFILE_DIR=${dest} npm run dev`);
}
