/** 넓은 표의 가로 스크롤 위치를 바깥 요소에 표시한다. */
export function initTableScroll(): void {
  document.querySelectorAll<HTMLElement>('.prose .table-wrap:not([data-scroll-bound])').forEach((wrap) => {
    const scroller = wrap.querySelector<HTMLElement>('.table-scroll');
    if (!scroller) return;
    wrap.dataset.scrollBound = '1';

    const update = () => {
      const max = scroller.scrollWidth - scroller.clientWidth;
      if (max <= 1) {
        delete wrap.dataset.scroll;
        scroller.removeAttribute('tabindex');
        return;
      }
      wrap.dataset.scroll = scroller.scrollLeft <= 1 ? 'start' : scroller.scrollLeft >= max - 1 ? 'end' : 'mid';
      scroller.tabIndex = 0;
    };

    scroller.addEventListener('scroll', update, { passive: true });
    // 글꼴에 따라 열 너비가 변하므로 표 자체도 관찰한다.
    const observer = new ResizeObserver(update);
    observer.observe(scroller);
    const table = scroller.querySelector('table');
    if (table) observer.observe(table);
    update();
  });
}
