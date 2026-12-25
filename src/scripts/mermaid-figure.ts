/** Mermaid 그림과 코드 보기를 전환하고 원문을 복사한다. */
export function initMermaidFigures(): void {
  document
    .querySelectorAll<HTMLElement>('.mermaid-figure:not([data-mmd-bound])')
    .forEach((fig) => {
      fig.dataset.mmdBound = '1';

      const toggle = fig.querySelector<HTMLButtonElement>('.mmd-toggle');
      toggle?.addEventListener('click', () => {
        const toCode = fig.dataset.view !== 'code';
        fig.dataset.view = toCode ? 'code' : 'diagram';
        toggle.setAttribute('aria-pressed', String(toCode));
        toggle.setAttribute('aria-label', toCode ? '그림 보기' : '코드 보기');
      });

      const copyBtn = fig.querySelector<HTMLButtonElement>('.mmd-copy');
      copyBtn?.addEventListener('click', async () => {
        const src = fig.querySelector('.mermaid-source code')?.textContent ?? '';
        if (!src) return;
        try {
          await navigator.clipboard.writeText(src);
          copyBtn.classList.add('copied');
          copyBtn.setAttribute('aria-label', '복사 완료');
          window.setTimeout(() => {
            copyBtn.classList.remove('copied');
            copyBtn.setAttribute('aria-label', '그림 원본 복사');
          }, 1200);
        } catch {
          copyBtn.title = '복사 실패. 직접 선택해 주세요';
        }
      });
    });
}
