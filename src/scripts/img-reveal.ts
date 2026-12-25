/** 화면 전환 중에는 이미지를 즉시 표시하고 처음 열 때는 디코딩 후 서서히 표시한다. */

type VT = { finished: Promise<unknown> };

let activeTransition: VT | null = null;

// startViewTransition을 감싸 진행 상태를 추적한다.
if (typeof document !== 'undefined' && document.startViewTransition) {
  const orig = document.startViewTransition.bind(document);
  document.startViewTransition = ((cb: () => void) => {
    const vt = orig(cb) as VT;
    activeTransition = vt;
    vt.finished
      .catch(() => {})
      .finally(() => {
        if (activeTransition === vt) activeTransition = null;
      });
    return vt;
  }) as typeof document.startViewTransition;
}

/** 새 화면을 캡처하기 전에 최종 스타일을 즉시 반영한다. */
function revealInstant(el: HTMLElement) {
  el.style.transition = 'none';
  el.classList.add('is-loaded');
  void el.offsetWidth;
  el.style.transition = '';
}

/** 처음 불러올 때는 디코딩을 마친 후 표시한다. */
async function reveal(el: HTMLElement, img: HTMLImageElement, waitForTransition: boolean) {
  try {
    await img.decode();
  } catch {
    return; // 디코딩 실패는 onerror에서 처리한다.
  }
  const vt = waitForTransition ? activeTransition : null;
  if (vt) {
    try {
      await vt.finished;
    } catch {
      // 전환을 취소해도 이미지는 표시한다.
    }
  }
  el.classList.add('is-loaded');
}

export function initImgReveal() {
  document
    .querySelectorAll<HTMLElement>('.img-reveal:not([data-reveal-bound])')
    .forEach((el) => {
      el.dataset.revealBound = '1';
      // 화면 전환 중에는 캡처에 최종 상태를 반영한다.
      if (activeTransition) {
        revealInstant(el);
        return;
      }
      // 이미지와 마스크를 포함한 배경 전체를 함께 표시한다.
      const img = el instanceof HTMLImageElement ? el : el.querySelector('img');
      if (!img) {
        el.classList.add('is-loaded');
        return;
      }
      if (img.complete && img.naturalWidth > 0) {
        reveal(el, img, false); // 준비된 이미지도 디코딩 후 표시한다.
      } else {
        img.addEventListener('load', () => reveal(el, img, true), { once: true });
      }
    });
}
