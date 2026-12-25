/** 문자를 차례로 출력하고 숫자 구간에 도달하면 숫자를 올린다. */

export interface TypewriterOptions {
  /** 글자 간격은 기본 24ms */
  charDelay?: number;
  /** 시작 지연 시간(ms) */
  delay?: number;
  /** 숫자 전환은 기본 460ms */
  countDuration?: number;
  signal?: AbortSignal;
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal?.aborted) return resolve();
    const t = window.setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        window.clearTimeout(t);
        resolve();
      },
      { once: true },
    );
  });
}

/** 문장 부호 뒤에는 글자 간격의 몇 배만큼 쉰다. */
const PUNCT_PAUSE: Record<string, number> = {
  ',': 6,
  '，': 6,
  '、': 5,
  ';': 6,
  '；': 6,
  ':': 5,
  '：': 5,
  '。': 8,
  '—': 5,
  '·': 3,
};

export function countUp(
  el: HTMLElement,
  target: number,
  decimals: number,
  duration: number,
  signal?: AbortSignal,
) {
  const start = performance.now();
  const step = (now: number) => {
    if (signal?.aborted) {
      el.textContent = target.toFixed(decimals);
      return;
    }
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = (target * eased).toFixed(decimals);
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = target.toFixed(decimals);
  };
  requestAnimationFrame(step);
}

export async function runTypewriter(
  root: HTMLElement,
  opts: TypewriterOptions = {},
): Promise<void> {
  const textEl = root.querySelector<HTMLElement>('[data-typewriter-text]');
  if (!textEl) return;
  if (!(textEl.textContent ?? '').trim()) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { signal } = opts;
  if (signal?.aborted) return;

  interface TextSeg {
    node: Text;
    value: string;
  }
  interface NumSeg {
    el: HTMLElement;
    target: number;
    decimals: number;
  }
  const segments: (TextSeg | NumSeg)[] = [];

  for (const node of [...textEl.childNodes]) {
    if (node.nodeType === Node.TEXT_NODE) {
      const value = node.nodeValue ?? '';
      // 들여쓰기로 생긴 빈 텍스트는 제외한다.
      if (value.trim() === '' && value.includes('\n')) continue;
      segments.push({ node: node as Text, value });
    } else if (node instanceof HTMLElement && node.dataset.countTo !== undefined) {
      segments.push({
        el: node,
        target: Number(node.dataset.countTo) || 0,
        decimals: Number(node.dataset.decimals ?? '0') || 0,
      });
    }
  }
  if (segments.length === 0) return;

  if (opts.delay) await sleep(opts.delay, signal);
  if (signal?.aborted) return;

  // 입력 중 높이만 고정해 레이아웃이 흔들리지 않게 한다.
  const h = textEl.offsetHeight;
  root.style.minHeight = `${h}px`;

  for (const seg of segments) {
    if ('node' in seg) seg.node.nodeValue = '';
    else seg.el.textContent = '';
  }

  const caret = root.querySelector<HTMLElement>('[data-typewriter-caret]');
  root.dataset.typing = 'true';
  const charDelay = opts.charDelay ?? 24;

  for (const seg of segments) {
    if (signal?.aborted) return;
    if ('node' in seg) {
      for (let i = 1; i <= seg.value.length; i++) {
        if (signal?.aborted) return;
        seg.node.nodeValue = seg.value.slice(0, i);
        if (caret) textEl.appendChild(caret);
        await sleep(charDelay, signal);
        // 문장 부호에서 잠시 쉰다.
        const pause = PUNCT_PAUSE[seg.value[i - 1]];
        if (pause) await sleep(charDelay * pause, signal);
      }
    } else {
      // 숫자 전환과 뒷부분 출력을 동시에 진행한다.
      seg.el.textContent = (0).toFixed(seg.decimals);
      if (caret) textEl.appendChild(caret);
      countUp(seg.el, seg.target, seg.decimals, opts.countDuration ?? 460, signal);
    }
  }

  if (caret) textEl.appendChild(caret);
  root.dataset.done = 'true';

  // 커서가 사라지면 높이 고정을 풀어 화면 너비에 맞춰 재배치한다.
  window.setTimeout(() => {
    if (signal?.aborted) return;
    root.style.minHeight = '';
  }, 750);
}
