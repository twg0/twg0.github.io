/** 기본 제목과 영문 제목의 회전 시점을 제어한다. */

const INTERVAL = 5000;

let canvasCtx: CanvasRenderingContext2D | null = null;

/** 줄 상자를 제외한 실제 글자의 높이 */
function inkHeight(font: string, text: string): number {
  canvasCtx ??= document.createElement('canvas').getContext('2d')!;
  canvasCtx.font = font;
  const m = canvasCtx.measureText(text);
  return m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
}

async function calibrate(flip: HTMLElement) {
  const zh = flip.querySelector<HTMLElement>('.tf-zh');
  const en = flip.querySelector<HTMLElement>('[data-tf-en]');
  if (!zh || !en) return;
  try {
    await document.fonts.ready;
  } catch {
    /* 글꼴이 준비되지 않아도 기본 비율로 진행한다. */
  }
  const zhCs = getComputedStyle(zh);
  const enCs = getComputedStyle(en);
  const zhH = inkHeight(`${zhCs.fontWeight} ${zhCs.fontSize} ${zhCs.fontFamily}`, zh.textContent ?? '');
  const enH = inkHeight(`${enCs.fontWeight} ${enCs.fontSize} ${enCs.fontFamily}`, en.textContent ?? '');
  if (zhH > 0 && enH > 0) {
    const scale = zhH / enH;
    if (Math.abs(scale - 1) > 0.03) en.style.fontSize = `${scale.toFixed(3)}em`;
  }
}

export function initTitleFlip() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document
    .querySelectorAll<HTMLElement>('[data-title-flip]:not([data-flip-bound])')
    .forEach((flip) => {
      flip.dataset.flipBound = '1';
      calibrate(flip);
      let timer = 0;
      const tick = () => flip.classList.toggle('show-en');
      const start = () => {
        stop();
        timer = window.setInterval(tick, INTERVAL);
      };
      const stop = () => window.clearInterval(timer);
      const onVisible = () => {
        if (document.visibilityState === 'visible') {
          tick(); // 화면으로 돌아오면 바로 전환한다.
          start();
        } else {
          stop();
        }
      };
      document.addEventListener('visibilitychange', onVisible);
      start();
      document.addEventListener(
        'astro:before-swap',
        () => {
          stop();
          document.removeEventListener('visibilitychange', onVisible);
        },
        { once: true },
      );
    });
}

// 페이지를 이동할 때마다 초기화한다.
if (typeof document !== 'undefined') {
  document.addEventListener('astro:page-load', initTitleFlip);
}
