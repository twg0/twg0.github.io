/** 표를 너비, 테두리, 가로 스크롤을 담당하는 세 겹의 요소로 감싼다. */
function isElement(node, name) {
  return node && node.type === 'element' && node.tagName === name;
}

function hasClass(node, cls) {
  const c = node.properties?.className;
  return Array.isArray(c) ? c.includes(cls) : c === cls;
}

function div(className, children) {
  return { type: 'element', tagName: 'div', properties: { className: [className] }, children };
}

export function rehypeTables() {
  return (tree) => {
    const walk = (node) => {
      if (!node || !Array.isArray(node.children)) return;
      if (node.type === 'element' && hasClass(node, 'table-scroll')) return;
      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];
        if (isElement(child, 'table')) {
          node.children[i] = div('table-wrap', [div('table-frame', [div('table-scroll', [child])])]);
        } else {
          walk(child);
        }
      }
    };
    walk(tree);
  };
}
