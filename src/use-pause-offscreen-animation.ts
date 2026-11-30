import { useEffect, type RefObject } from 'react';

export function usePauseOffscreenAnimation(
  target: RefObject<Element | null>,
  attribute: string,
  enabled = true,
) {
  useEffect(() => {
    if (!enabled) return;
    const element = target.current;
    const view = element?.ownerDocument.defaultView;
    if (!element || !view) return;
    const document = element.ownerDocument;
    const supportsIntersection = typeof view.IntersectionObserver === 'function';
    let intersecting = !supportsIntersection;

    const update = () => element.toggleAttribute(attribute, !intersecting || document.hidden);
    const observer = supportsIntersection ? new view.IntersectionObserver(entries => {
      const latest = entries.at(-1);
      if (!latest) return;
      intersecting = latest.isIntersecting;
      update();
    }) : undefined;
    update();
    observer?.observe(element);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', update);
      element.removeAttribute(attribute);
    };
  }, [target, attribute, enabled]);
}
