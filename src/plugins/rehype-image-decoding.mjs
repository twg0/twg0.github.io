/** Markdown 본문 이미지는 비동기로 디코딩한다. */
export function rehypeImageDecoding() {
  return (tree) => {
    const walk = (node) => {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'element' && node.tagName === 'img') {
        node.properties = { ...node.properties, decoding: 'async' };
      }
      if (Array.isArray(node.children)) node.children.forEach(walk);
    };
    walk(tree);
  };
}
