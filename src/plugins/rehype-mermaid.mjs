/** 빌드 시 Mermaid 블록을 손그림 스타일의 밝은 테마와 어두운 테마용 그림으로 변환한다. */
import { createMermaidRenderer } from 'mermaid-isomorphic';

let renderer = null;
let broken = false;
let seq = 0;

const BASE_CONFIG = {
  look: 'handDrawn',
  handDrawnSeed: 42,
  // 브라우저의 동아시아 필기체 지원이 일정하지 않아 일반 글꼴을 쓴다.
  fontFamily: 'arial, sans-serif',
};

async function renderDual(source) {
  if (broken) return null;
  try {
    renderer ??= createMermaidRenderer();
    const id = seq++;
    // 공유 브라우저는 동시 렌더링을 지원하지 않는다.
    const light = (await renderer([source], { mermaidConfig: { ...BASE_CONFIG, theme: 'default' }, prefix: `mmd-l${id}-` }))[0];
    const dark = (await renderer([source], { mermaidConfig: { ...BASE_CONFIG, theme: 'dark' }, prefix: `mmd-d${id}-` }))[0];
    if (!light || light.status !== 'fulfilled') throw light?.reason ?? new Error('렌더링 결과 없음');
    if (!dark || dark.status !== 'fulfilled') throw dark?.reason ?? new Error('렌더링 결과 없음');
    return [light.value.svg, dark.value.svg];
  } catch (e) {
    console.warn('[mermaid] 렌더링에 실패해 코드 블록을 유지합니다:', e);
    const msg = (e && (e.message || e.reason?.message)) || String(e);
    // 구문 오류는 해당 그림만 건너뛰고 환경 오류가 나면 이후 렌더링도 중단한다.
    if (/browser|chromium|playwright|Executable|launch/i.test(msg)) broken = true;
    return null;
  }
}

/** hast 텍스트 수집 */
function textOf(node) {
  if (node.type === 'text') return node.value;
  return (node.children ?? []).map(textOf).join('');
}

function isMermaidPre(node) {
  if (node.type !== 'element' || node.tagName !== 'pre') return false;
  // hast의 속성 이름은 카멜 표기법을 쓴다.
  if (node.properties?.dataLanguage === 'mermaid') return true;
  const code = node.children?.find((c) => c.type === 'element' && c.tagName === 'code');
  const cls = code?.properties?.className;
  return Array.isArray(cls) && cls.includes('language-mermaid');
}

function walk(node, fn, parent = null, index = -1) {
  fn(node, parent, index);
  if (Array.isArray(node.children)) {
    node.children.forEach((c, i) => walk(c, fn, node, i));
  }
}

export function rehypeMermaid() {
  return async (tree) => {
    const jobs = [];
    walk(tree, (node, parent, index) => {
      if (parent && isMermaidPre(node)) jobs.push({ node, parent, index });
    });
    if (!jobs.length) return;

    for (const { node, parent, index } of jobs) {
      const code = node.children.find((c) => c.type === 'element' && c.tagName === 'code');
      const source = textOf(code).trim();
      const dual = await renderDual(source);
      if (!dual) continue; // 원본 유지

      // 코드 화면에서 astro-code 구조를 유지한다.
      node.properties = node.properties || {};
      const existingCls = node.properties.className;
      const clsArr = Array.isArray(existingCls)
        ? existingCls
        : typeof existingCls === 'string'
          ? existingCls.split(/\s+/)
          : [];
      node.properties.className = [...new Set([...clsArr, 'astro-code', 'mermaid-source'])];
      node.properties.dataLanguage = 'mermaid';
      node.properties.dataCopyBound = '1';

      const svgIcon = (paths) => ({
        type: 'raw',
        value: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`,
      });
      const ICON_IMG =
        '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>';
      const ICON_CODE = '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>';
      const ICON_COPY =
        '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>';
      const ICON_CHECK = '<path d="M20 6 9 17l-5-5"/>';

      const iconBtn = (cls, label, icons) => ({
        type: 'element',
        tagName: 'button',
        properties: { type: 'button', className: ['mmd-btn', cls], ariaLabel: label, title: label },
        children: icons.map((i) => ({
          type: 'element',
          tagName: 'span',
          properties: { className: ['mmd-ic', i[1]], ariaHidden: 'true' },
          children: [svgIcon(i[0])],
        })),
      });

      parent.children[index] = {
        type: 'element',
        tagName: 'figure',
        properties: { className: ['mermaid-figure'], dataMermaidFigure: '', dataView: 'diagram' },
        children: [
          {
            type: 'element',
            tagName: 'div',
            properties: { className: ['mermaid-chrome'] },
            children: [
              {
                type: 'element',
                tagName: 'span',
                properties: { className: ['mermaid-badge'] },
                children: [{ type: 'text', value: 'mermaid' }],
              },
              iconBtn('mmd-toggle', '그림과 코드 전환', [
                [ICON_CODE, 'ic-code'],
                [ICON_IMG, 'ic-img'],
              ]),
              iconBtn('mmd-copy', '그림 원본 복사', [
                [ICON_COPY, 'ic-copy'],
                [ICON_CHECK, 'ic-check'],
              ]),
            ],
          },
          {
            type: 'element',
            tagName: 'div',
            properties: { className: ['mermaid-canvas'] },
            children: [
              {
                type: 'element',
                tagName: 'div',
                properties: { className: ['mermaid-svg', 'mermaid-svg-light'] },
                children: [{ type: 'raw', value: dual[0] }],
              },
              {
                type: 'element',
                tagName: 'div',
                properties: { className: ['mermaid-svg', 'mermaid-svg-dark'] },
                children: [{ type: 'raw', value: dual[1] }],
              },
            ],
          },
          node, // 코드 보기
        ],
      };
    }
  };
}
