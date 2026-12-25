/** 실제 GFM 표 변환 과정에서 rehype-tables를 검사한다. */
import assert from 'node:assert';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { gfmTable } from 'micromark-extension-gfm-table';
import { gfmTableFromMarkdown } from 'mdast-util-gfm-table';
import { toHast } from 'mdast-util-to-hast';
import { toHtml } from 'hast-util-to-html';
import { rehypeTables } from '../src/plugins/rehype-tables.mjs';

let passed = 0;
function ok(name) {
  passed++;
  console.log(`  ✓ ${name}`);
}

/** times만큼 반복해도 같은 HTML이 나오는지 확인한다. */
function render(md, times = 1) {
  const mdast = fromMarkdown(md, { extensions: [gfmTable()], mdastExtensions: [gfmTableFromMarkdown()] });
  const hast = toHast(mdast);
  for (let i = 0; i < times; i++) rehypeTables()(hast);
  return toHtml(hast);
}

const TABLE = '| 지표 | 최적화 전 | 최적화 후 |\n| --- | ---: | :---: |\n| 프레임 속도 | 12 | 58 |';

// 세 겹의 요소 순서
{
  const html = render(TABLE);
  assert.ok(
    html.startsWith('<div class="table-wrap"><div class="table-frame"><div class="table-scroll"><table>'),
    '요소 순서 wrap > frame > scroll > table',
  );
  assert.ok(html.endsWith('</table></div></div></div>'), '닫는 순서');
  ok('세 겹 구조');
}

// CSS에 필요한 정렬 속성 유지
{
  const html = render(TABLE);
  assert.ok(html.includes('<td align="right">12</td>'), '오른쪽 정렬');
  assert.ok(html.includes('<td align="center">58</td>'), '가운데 정렬');
  ok('정렬 속성 유지');
}

// 반복 실행 시 중복 방지
{
  const once = render(TABLE, 1);
  const twice = render(TABLE, 2);
  assert.strictEqual(twice, once, '두 번 실행해도 같은 결과');
  assert.strictEqual((twice.match(/table-wrap/g) ?? []).length, 1, '한 겹만 사용 wrap');
  ok('반복 실행 시 중복 방지');
}

// 여러 표와 목록 및 인용 안의 표 처리
{
  const html = render(`${TABLE}\n\n본문\n\n${TABLE}\n\n> ${TABLE.replace(/\n/g, '\n> ')}`);
  assert.strictEqual((html.match(/class="table-wrap"/g) ?? []).length, 3, '표 세 개를 각각 처리');
  assert.strictEqual((html.match(/<table>/g) ?? []).length, 3, '표 개수 유지');
  ok('여러 표와 중첩된 표');
}

// 표가 없는 문서 유지
{
  const md = '# 제목\n\n문단 | 표가 아님';
  assert.ok(!render(md).includes('table-wrap'), '표가 없으면 감싸지 않음');
  ok('표가 없으면 그대로 유지');
}

console.log(`\n전체 ${passed}개 검사 통과`);
