/** 개발 서버 없이 이미지 보호 플러그인의 훅을 직접 검사한다. */
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { remarkImageGuard, viteImageGuard } from '../src/plugins/image-guard.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tl-image-guard-'));

let passed = 0;
function ok(name) {
  passed++;
  console.log(`  ✓ ${name}`);
}

// Vite에서 content-assets.mjs 정리
const postsDir = path.join(tmp, 'src', 'profiles', 'active', 'posts');
fs.mkdirSync(path.join(postsDir, 'image', 'a'), { recursive: true });
fs.writeFileSync(path.join(postsDir, 'ok.md'), 'x');
fs.writeFileSync(path.join(postsDir, 'image', 'a', 'real.png'), 'png');

const goodId = 'image/a/real.png?astroContentImageFlag=&importer=src%2Fprofiles%2Factive%2Fposts%2Fok.md';
const badId = 'image/ghost/missing.png?astroContentImageFlag=&importer=src%2Fprofiles%2Factive%2Fposts%2Fgone.md';
const assetsFile = path.join(tmp, 'content-assets.mjs');
fs.writeFileSync(
  assetsFile,
  `import __GOOD__ from "${goodId}";\nimport __BAD__ from "${badId}";\nexport default new Map([[${JSON.stringify(goodId)}, __GOOD__], [${JSON.stringify(badId)}, __BAD__]]);\n`,
);

const warnings = [];
const origWarn = console.warn;
console.warn = (...args) => warnings.push(args.join(' '));

const plugin = viteImageGuard();
plugin.configResolved({ root: tmp });
const out = plugin.load(assetsFile);

console.warn = origWarn;
assert.ok(out, '잘못된 항목이 있으면 load가 정리한 모듈 반환');
assert.ok(out.includes('__GOOD__'), '정상 항목 유지');
assert.ok(!out.includes('__BAD__'), '잘못된 항목 제거');
assert.ok(!out.includes('ghost'), '잘못된 참조 제외');
assert.ok(warnings.some((w) => w.includes('image-guard') && w.includes('ghost')), '제거 시 경고 출력');
ok('load content-assets.mjs 정리(잘못된 항목 제거 및 경고)');

// 정상 모듈은 그대로 통과시킨다.
const cleanFile = path.join(tmp, 'clean-assets.mjs');
fs.writeFileSync(cleanFile, `import __G__ from "${goodId}";\nexport default new Map([[${JSON.stringify(goodId)}, __G__]]);\n`);
assert.equal(plugin.load(cleanFile), null, '정상 모듈은 처리하지 않음');
ok('정상 모듈 유지');

// resolveId는 누락 파일만 대체한다.
assert.equal(plugin.resolveId(goodId), null, '유효한 참조 유지');
const missing = plugin.resolveId(badId);
assert.ok(missing?.startsWith('\0towardslight:missing-content-image:'), '잘못된 참조는 대체 모듈 사용');
const mod = plugin.load(missing);
assert.ok(mod.includes('data:image/svg+xml'), '대체 모듈에서 내보내는 형식 SVG data URI');
ok('resolveId 오류 시 대체 모듈 사용');

// remark는 올바른 참조를 보존한다.
function mdast(url) {
  return { type: 'root', children: [{ type: 'paragraph', children: [{ type: 'image', url, alt: 'a' }] }] };
}
const file = { dirname: postsDir, path: path.join(postsDir, 'ok.md') };
const missingTree = mdast('image/a/not-there.png');
remarkImageGuard()(missingTree, file);
assert.ok(missingTree.children[0].children[0].url.startsWith('data:image/svg+xml'), '누락 이미지 대체');
const okTree = mdast('image/a/real.png');
remarkImageGuard()(okTree, file);
assert.equal(okTree.children[0].children[0].url, 'image/a/real.png', '기존 이미지 유지');
const remoteTree = mdast('https://example.com/x.png');
remarkImageGuard()(remoteTree, file);
assert.equal(remoteTree.children[0].children[0].url, 'https://example.com/x.png', '원격 이미지 유지');
ok('remark 처리 시 누락 이미지만 대체하고 기존 이미지와 원격 이미지 유지');

fs.rmSync(tmp, { recursive: true, force: true });
console.log(`\n전체 ${passed}개 검사 통과`);
