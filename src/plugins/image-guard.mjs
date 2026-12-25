/** 본문 이미지를 두 단계로 검사해 파일 하나가 없어도 빌드가 계속되도록 한다. */
import fs from 'node:fs';
import path from 'node:path';

/** 테마에 관계없이 회색 점선과 원래 경로가 보이는 대체 SVG */
function placeholderSrc(ref) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
  <rect width="799" height="449" x="0.5" y="0.5" rx="12" fill="none" stroke="#9aa096" stroke-width="2" stroke-dasharray="8 6" opacity="0.55"/>
  <text x="400" y="215" text-anchor="middle" font-family="ui-monospace, monospace" font-size="20" fill="#9aa096">이미지 없음</text>
  <text x="400" y="250" text-anchor="middle" font-family="ui-monospace, monospace" font-size="14" fill="#9aa096" opacity="0.8">${ref
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')}</text>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** 로컬 상대 경로만 검사한다. */
function isLocalRelative(src) {
  return !!src && !/^(?:https?:)?\/\//.test(src) && !src.startsWith('/') && !src.startsWith('data:');
}

function safeDecode(src) {
  try {
    return decodeURIComponent(src);
  } catch {
    return src;
  }
}

export function remarkImageGuard() {
  return (tree, file) => {
    const dir = file.dirname ?? (file.path ? path.dirname(file.path) : null);
    if (!dir) return;
    const article = file.path ? path.basename(file.path) : '(알 수 없는 글)';

    const guard = (node) => {
      const src = node.url;
      if (!isLocalRelative(src)) return;
      if (fs.existsSync(path.resolve(dir, safeDecode(src)))) return;
      console.warn(`[image-guard] 누락 이미지를 대체했습니다: ${src}(${article}). 이미지를 추가한 뒤 글을 다시 저장하세요`);
      node.url = placeholderSrc(src);
    };

    const walk = (node) => {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'image' || node.type === 'definition') guard(node);
      if (Array.isArray(node.children)) node.children.forEach(walk);
    };
    walk(tree);
  };
}

const MISSING_PREFIX = '\0towardslight:missing-content-image:';

/** 가져오는 파일을 기준으로 실제 이미지가 있는지 확인한다. */
function contentImageResolvable(root, base, importerParam) {
  const importerPath = path.resolve(root, safeDecode(importerParam));
  return fs.existsSync(path.resolve(path.dirname(importerPath), safeDecode(base)));
}

const IMPORT_RE = /^import\s+([\w$]+)\s+from\s+"([^"]+)";$/gm;

/** Vite의 load 단계에서 캐시된 content-assets.mjs를 정리하고 resolveId로 누락 이미지 참조를 보완한다.
 * @returns {import('vite').Plugin} */
export function viteImageGuard() {
  let root = process.cwd();
  const dropped = [];
  return {
    name: 'towardslight:content-image-guard',
    enforce: 'pre',
    configResolved(config) {
      root = config.root;
    },
    resolveId(id) {
      if (!id.includes('astroContentImageFlag')) return null;
      const [base, query] = id.split('?');
      const importerParam = new URLSearchParams(query ?? '').get('importer');
      if (!importerParam) return null;
      if (contentImageResolvable(root, base, importerParam)) return null;
      console.warn(`[image-guard] 본문 이미지를 찾지 못해 대체했습니다: ${base}(참조 파일: ${importerParam}). 프로필 변경 후 개발 서버를 다시 시작하세요`);
      return MISSING_PREFIX + encodeURIComponent(base);
    },
    load(id) {
      if (id.startsWith(MISSING_PREFIX)) {
        return `export default ${JSON.stringify(placeholderSrc(safeDecode(id.slice(MISSING_PREFIX.length))))}`;
      }
      if (!id.includes('content-assets.mjs')) return null;
      const file = id.split('?')[0].replace(/^\/(?=[A-Za-z]:)/, '');
      let src;
      try {
        src = fs.readFileSync(file, 'utf8');
      } catch {
        return null;
      }

      const imports = [...src.matchAll(IMPORT_RE)];
      if (!imports.length) return null;
      const kept = [];
      for (const [, varName, importId] of imports) {
        const [base, query] = importId.split('?');
        const importerParam = new URLSearchParams(query ?? '').get('importer');
        if (importerParam && !contentImageResolvable(root, base, importerParam)) {
          dropped.push(base);
          continue;
        }
        kept.push([varName, importId]);
      }
      if (dropped.length === 0) return null; // 정상 항목은 그대로 전달한다.
      for (const base of dropped.splice(0)) {
        console.warn(`[image-guard] 캐시에서 잘못된 이미지 참조를 제거했습니다: ${base}(프로필 변경 후 남은 참조는 개발 서버를 다시 시작하면 정리됩니다)`);
      }
      const importLines = kept.map(([v, i]) => `import ${v} from "${i}";`).join('\n');
      const entries = kept.map(([v, i]) => `[${JSON.stringify(i)}, ${v}]`).join(', ');
      return `${importLines}\nexport default new Map([${entries}]);`;
    },
  };
}
