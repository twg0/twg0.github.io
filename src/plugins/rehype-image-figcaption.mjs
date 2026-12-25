/** 한 문단에 설명이 있는 이미지만 있으면 figure와 figcaption으로 감싼다. */
const PLACEHOLDER_MARK = 'data:image/svg+xml';

/** Obsidian이 자동 생성한 숫자 파일명은 설명에서 제외한다. */
const TIMESTAMP_ALT = /^\d{6,}$/;

function isElement(node, name) {
  return node && node.type === 'element' && node.tagName === name;
}

function isWhitespaceText(node) {
  return node && node.type === 'text' && !node.value.trim();
}

export function rehypeImageFigcaption() {
  return (tree) => {
    const walk = (node) => {
      if (!node || typeof node !== 'object' || !Array.isArray(node.children)) return;
      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];
        if (isElement(child, 'p')) {
          const meaningful = child.children.filter((c) => !isWhitespaceText(c));
          if (meaningful.length === 1 && isElement(meaningful[0], 'img')) {
            const img = meaningful[0];
            const alt = img.properties?.alt;
            const src = String(img.properties?.src ?? '');
            if (alt && !TIMESTAMP_ALT.test(alt.trim()) && !src.startsWith(PLACEHOLDER_MARK)) {
              node.children[i] = {
                type: 'element',
                tagName: 'figure',
                properties: {},
                children: [
                  img,
                  {
                    type: 'element',
                    tagName: 'figcaption',
                    properties: {},
                    children: [{ type: 'text', value: alt }],
                  },
                ],
              };
              continue; // 이미 변환한 문단은 다시 탐색하지 않는다.
            }
          }
        }
        walk(child);
      }
    };
    walk(tree);
  };
}
