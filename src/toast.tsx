import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';
import { cx } from './cx';
import { usePauseOffscreenAnimation } from './use-pause-offscreen-animation';

const EXIT_DURATION = 220;
const STACK_GAP = 8;
const STACK_PEEK = 12;

export type ToastViewportProps = ComponentPropsWithoutRef<'div'> & {
  stackLayout?: 'overlap' | 'list';
};

export const ToastViewport = /* @__PURE__ */ forwardRef<HTMLDivElement, ToastViewportProps>(
  ({ className, stackLayout = 'overlap', ...props }, ref) => {
    const root = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => root.current!, []);

    useEffect(() => {
      const viewport = root.current;
      const view = viewport?.ownerDocument.defaultView;
      if (!viewport || !view || typeof view.matchMedia !== 'function' ||
          typeof view.requestAnimationFrame !== 'function' ||
          typeof view.cancelAnimationFrame !== 'function' ||
          typeof view.MutationObserver !== 'function') return;
      const browser = view;
      const reduced = browser.matchMedia('(prefers-reduced-motion: reduce)');
      const hover = browser.matchMedia('(hover: hover) and (pointer: fine)');
      let pointer = false;
      let focused = false;
      let frame = 0;
      const observed = new Set<Element>();
      const resize = typeof browser.ResizeObserver === 'undefined' ? undefined : new browser.ResizeObserver(() => schedule());
      resize?.observe(viewport);

      const layout = () => {
        const regions = Array.from(viewport.children).filter(
          (element): element is HTMLElement => element instanceof browser.HTMLElement && element.classList.contains('om-toast-region'),
        );
        const cards = regions.flatMap(region => {
          const card = region.querySelector<HTMLElement>('.om-toast');
          return card ? [{ region, card }] : [];
        });
        const active = cards.filter(({ region }) => region.dataset.state === 'open');
        for (const element of observed) {
          if (!cards.some(({ card }) => card === element)) {
            resize?.unobserve(element);
            observed.delete(element);
          }
        }
        for (const { card } of cards) {
          if (!observed.has(card)) {
            observed.add(card);
            resize?.observe(card);
          }
        }

        const measurements = active.map(({ region, card }) => ({ region, height: card.offsetHeight }));
        const fullHeight = measurements.reduce((sum, { height }) => sum + height + STACK_GAP, 0) - STACK_GAP;
        const frontHeight = measurements.at(-1)?.height ?? 0;
        const blockLimit = browser.getComputedStyle(viewport).maxBlockSize;
        const maxHeight = /^\d+(?:\.\d+)?px$/.test(blockLimit)
          ? Math.min(browser.innerHeight - 32, Number.parseFloat(blockLimit))
          : browser.innerHeight - 32;
        const expanded = stackLayout === 'list' || reduced.matches || !hover.matches || pointer || focused || frontHeight + 2 * STACK_PEEK > maxHeight;
        const overflow = expanded && fullHeight > maxHeight;
        let offset = 0;
        measurements.reverse().forEach(({ region, height }, index) => {
          const depth = Math.min(index, 2);
          const scale = expanded ? 1 : 1 - depth * .045;
          const collapsedHeight = Math.min(height, frontHeight) * scale;
          const collapsedOffset = depth === 0 ? 0 : frontHeight + depth * STACK_PEEK - collapsedHeight;
          region.style.setProperty('--om-toast-offset', `${expanded ? offset : collapsedOffset}px`);
          region.style.setProperty('--om-toast-scale', String(scale));
          region.style.setProperty('--om-toast-layer', String(active.length - index));
          region.style.setProperty('--om-toast-front-height', `${frontHeight}px`);
          region.dataset.stackBack = String(!expanded && index > 0);
          region.dataset.stackHidden = String(!expanded && index > 2);
          offset += height + STACK_GAP;
        });
        viewport.style.setProperty('--om-toast-stack-height', `${Math.max(0, expanded ? fullHeight : frontHeight + Math.min(Math.max(0, active.length - 1), 2) * STACK_PEEK)}px`);
        viewport.dataset.stackReady = 'true';
        viewport.dataset.stackExpanded = String(expanded);
        viewport.dataset.stackOverflow = String(overflow);
        viewport.dataset.stackActive = String(active.length > 0);
      };
      function schedule() {
        if (frame) browser.cancelAnimationFrame(frame);
        frame = browser.requestAnimationFrame(() => { frame = 0; layout(); });
      }
      const mutation = new browser.MutationObserver(schedule);
      mutation.observe(viewport, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-state'] });
      const enter = (event: PointerEvent) => { if (event.pointerType === 'mouse') { pointer = true; schedule(); } };
      const leave = () => { pointer = false; schedule(); };
      const focusIn = () => { focused = true; schedule(); };
      const focusOut = (event: FocusEvent) => {
        focused = event.relatedTarget instanceof browser.Node && viewport.contains(event.relatedTarget);
        schedule();
      };
      viewport.addEventListener('pointerenter', enter);
      viewport.addEventListener('pointerleave', leave);
      viewport.addEventListener('focusin', focusIn);
      viewport.addEventListener('focusout', focusOut);
      reduced.addEventListener('change', schedule);
      hover.addEventListener('change', schedule);
      browser.addEventListener('resize', schedule);
      schedule();
      return () => {
        if (frame) browser.cancelAnimationFrame(frame);
        mutation.disconnect();
        resize?.disconnect();
        viewport.removeEventListener('pointerenter', enter);
        viewport.removeEventListener('pointerleave', leave);
        viewport.removeEventListener('focusin', focusIn);
        viewport.removeEventListener('focusout', focusOut);
        reduced.removeEventListener('change', schedule);
        hover.removeEventListener('change', schedule);
        browser.removeEventListener('resize', schedule);
      };
    }, [stackLayout]);

    return <div {...props} ref={root} className={cx('om-toast-viewport', className)} data-stack-layout={stackLayout} />;
  },
);
ToastViewport.displayName = 'ToastViewport';

export type ToastProps = Omit<ComponentPropsWithoutRef<'div'>, 'title'> & {
  open: boolean;
  title: string;
  onDismiss: () => void;
  dismissLabel?: string;
  tone?: 'neutral' | 'success' | 'info' | 'warning' | 'danger' | 'error' | 'loading';
  icon?: ReactNode;
  progress?: number;
  refreshRevision?: number;
};

const ToastIcon = ({ tone }: { tone: NonNullable<ToastProps['tone']> }) => {
  const icon = useRef<SVGSVGElement>(null);
  usePauseOffscreenAnimation(icon, 'data-om-toast-icon-paused', tone === 'loading');

  return (
    <svg ref={icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" data-icon={tone}>
      {tone === 'neutral' ? <><path d="M18 8a6 6 0 0 0-12 0c0 6-2 7-2 9h16c0-2-2-3-2-9" /><path d="M10 20h4" /></>
        : tone === 'success' ? <><circle cx="12" cy="12" r="9" /><path d="m8 12 2.5 2.5L16 9" /></>
          : tone === 'warning' ? <><path d="M10.3 4.7a2 2 0 0 1 3.4 0l7 12.1a2 2 0 0 1-1.7 3H5a2 2 0 0 1-1.7-3z" /><path d="M12 9v4m0 3h.01" /></>
            : tone === 'loading' ? <><circle cx="12" cy="12" r="9" opacity=".24" /><path d="M12 3a9 9 0 0 1 9 9" /></>
              : <><circle cx="12" cy="12" r="9" /><path d={tone === 'info' ? 'M12 11v5m0-8h.01' : 'm9 9 6 6m0-6-6 6'} /></>}
    </svg>
  );
};

export const Toast = /* @__PURE__ */ forwardRef<HTMLDivElement, ToastProps>(
  (
    {
      open,
      title,
      onDismiss,
      dismissLabel = 'Dismiss notification',
      tone = 'neutral',
      icon,
      progress,
      refreshRevision,
      children,
      className,
      ...props
    },
    ref,
  ) => {
    const [present, setPresent] = useState(open);
    useEffect(() => {
      if (open) {
        setPresent(true);
        return;
      }
      const reduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const timer = window.setTimeout(() => setPresent(false), reduced ? 0 : EXIT_DURATION);
      return () => window.clearTimeout(timer);
    }, [open]);

    const visible = open || present;
    const urgent = tone === 'danger' || tone === 'error';
    const refresh = open && refreshRevision ? (refreshRevision % 2 === 0 ? 'even' : 'odd') : undefined;
    const fraction = progress !== undefined && Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : undefined;
    return (
      <div {...props} ref={ref} className={cx('om-toast-region', className)} data-state={open ? 'open' : visible ? 'closing' : 'closed'}>
        <div className={visible ? 'om-toast' : undefined} data-tone={visible ? tone : undefined} data-state={open ? 'open' : 'closing'} data-refresh={refresh}>
          {visible && icon !== null && (
            <span className="om-toast-icon" aria-hidden="true" ref={element => { element?.setAttribute('inert', ''); }}>
              {icon === undefined ? <ToastIcon tone={tone} /> : icon}
            </span>
          )}
          <div role={urgent ? 'alert' : 'status'} aria-atomic="true">
            {open && <><strong>{title}</strong>{children && <div>{children}</div>}</>}
          </div>
          {!open && visible && <div aria-hidden="true" className="om-toast-exit-copy" ref={element => { element?.setAttribute('inert', ''); }}><strong>{title}</strong>{children && <div>{children}</div>}</div>}
          {open && <button type="button" onClick={onDismiss} aria-label={dismissLabel}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>}
          {!open && visible && <span aria-hidden="true" className="om-toast-close-placeholder" />}
          {visible && fraction !== undefined && (
            <span className="om-toast-progress" aria-hidden="true">
              <span style={{ transform: `scaleX(var(--om-toast-remaining, ${fraction}))` }} />
            </span>
          )}
        </div>
      </div>
    );
  },
);
Toast.displayName = 'Toast';
