/** 실제 Markdown 변환 과정에서 알림 블록을 검사한다. */
import assert from 'node:assert';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { toHast } from 'mdast-util-to-hast';
import { toHtml } from 'hast-util-to-html';
import { rehypeAlerts } from '../src/plugins/rehype-alerts.mjs';

let passed = 0;
function ok(name) {
  passed++;
  console.log(`  ✓ ${name}`);
}

/** 변환 결과를 HTML로 반환한다. */
function render(md) {
  const mdast = fromMarkdown(md);
  const hast = toHast(mdast);
  rehypeAlerts()(hast);
  return toHtml(hast);
}

// 다섯 유형을 인식하고 표식을 제거한다.
for (const type of ['note', 'tip', 'important', 'warning', 'caution']) {
  const html = render(`> [!${type}]\n> 본문 내용`);
  assert.ok(html.includes(`class="alert alert-${type}"`), `${type} 유형별 클래스`);
  assert.ok(html.includes(`<span>${type.toUpperCase()}</span>`), `${type} 기본 영문 제목`);
  assert.ok(!html.includes('[!'), `${type} 표식 제거`);
  assert.ok(html.includes('본문 내용'), `${type} 본문 유지`);
  assert.ok(!html.includes('<blockquote'), `${type} blockquote 제거`);
}
ok('다섯 유형의 변환과 기본 제목 및 표식 제거');

// 대소문자를 구분하지 않는다.
assert.ok(render('> [!Tip]\n> x').includes('alert-tip'), '대소문자 혼합 인식');
ok('대소문자 구분 없음');

// 표식 뒤의 문구를 제목으로 쓴다.
{
  const html = render('> [!TIP] 이전 전 필독\n> 내용');
  assert.ok(html.includes('<span>이전 전 필독</span>'), '사용자 제목 적용');
  assert.ok(!html.includes('>TIP<'), '기본 제목 대체');
  ok('사용자 제목');
}

// 빼기는 접고 더하기는 펼친다. 본문은 alert-body로 감싼다.
{
  const folded = render('> [!WARNING]-\n> 긴 설명');
  assert.ok(folded.includes('<details class="alert alert-warning alert-fold">'), '- 기호는 open 속성 제외');
  assert.ok(folded.includes('<summary class="alert-title">'), 'summary 제목 행');
  assert.ok(folded.includes('class="alert-body"'), '본문을 감싸는 요소');
  assert.ok(folded.includes('alert-chevron'), '접기 화살표');
  const expanded = render('> [!WARNING]+\n> 긴 설명');
  assert.ok(expanded.includes(' open>'), '+ 기호는 open 속성 포함');
  ok('접기 상태(- 접기 / + 펼치기)');
}

// 접기와 사용자 제목을 함께 쓴다.
{
  const html = render('> [!NOTE]- 접힌 메모\n> 내용');
  assert.ok(html.includes('<span>접힌 메모</span>'), '접었을 때도 사용자 제목 유지');
  ok('접기와 사용자 제목 함께 사용');
}

// 본문이 없으면 빈 문단 없이 제목만 표시한다.
{
  const html = render('> [!NOTE]');
  assert.ok(html.includes('alert-note'), '변환 적용');
  assert.ok(!html.includes('<p></p>') && !html.includes('<p>&#xA;</p>'), '빈 문단 제거');
  ok('본문 없는 안내 블록');
}

// 알 수 없는 유형은 일반 인용으로 둔다.
{
  const html = render('> [!FOO]\n> 내용');
  assert.ok(html.includes('<blockquote'), '알 수 없는 유형은 blockquote 유지');
  assert.ok(html.includes('[!FOO]'), '표식 유지');
  ok('알 수 없는 유형은 변환하지 않음');
}

// 표식이 없는 인용은 유지한다.
{
  const html = render('> 일반 인용');
  assert.ok(html.includes('<blockquote'), '일반 인용 유지');
  assert.ok(!html.includes('alert'), '클래스 미적용');
  ok('표식 없는 인용 유지');
}

// 첫 문단 뒤의 표식은 무시한다.
{
  const html = render('> 다른 이야기\n>\n> [!NOTE]\n> 내용');
  assert.ok(html.includes('<blockquote'), '두 번째 문단의 표식 무시');
  ok('첫 문단 시작에만 표식 허용');
}

// 여러 문단을 모두 보존한다.
{
  const html = render('> [!NOTE]\n> 첫 문단\n>\n> 두 번째 문단\n>\n> - 목록 항목');
  assert.ok(html.includes('첫 문단') && html.includes('두 번째 문단') && html.includes('<li>목록 항목</li>'), '문단과 목록 유지');
  ok('여러 문단과 목록 유지');
}

// 중첩된 인용도 처리한다.
{
  const html = render('> [!NOTE]\n> 바깥\n>\n> > [!TIP]\n> > 안쪽');
  assert.ok(html.includes('alert-note') && html.includes('alert-tip'), '두 단계 모두 변환');
  ok('중첩 안내 블록');
}

console.log(`\n전체 ${passed}개 검사 통과`);
