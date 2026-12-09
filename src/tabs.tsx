import { forwardRef, useCallback, useEffect, useState, type ComponentPropsWithoutRef } from 'react';
import { cx } from './cx';
import * as TabsPrimitive from '@radix-ui/react-tabs';

export const Tabs = TabsPrimitive.Root;

type TabsListProps = ComponentPropsWithoutRef<typeof TabsPrimitive.List> & {
  indicatorMotion?: 'slide' | 'static';
};

function offsetInList(tab: HTMLElement, list: HTMLElement, vertical: boolean) {
  let offset = 0;
  let node: HTMLElement | null = tab;
  for (; node && node !== list; node = node.offsetParent as HTMLElement | null) {
    offset += vertical ? node.offsetTop : node.offsetLeft;
    const parent = node.offsetParent;
    if (parent && parent !== list) offset += vertical ? parent.clientTop : parent.clientLeft;
  }
  if (node !== list) return null;

  for (let container = tab.parentElement; container && container !== list; container = container.parentElement) {
    offset -= vertical ? container.scrollTop : container.scrollLeft;
  }
  return offset;
}

export const TabsList = /* @__PURE__ */ forwardRef<HTMLDivElement, TabsListProps>(
  ({ className, indicatorMotion = 'slide', ...props }, ref) => {
    const [element, setElement] = useState<HTMLDivElement | null>(null);
    const slidingRef = useCallback((node: HTMLDivElement | null) => {
      setElement(node);
      if (typeof ref === 'function') return ref(node);
      if (ref) ref.current = node;
    }, [ref]);

    useEffect(() => {
      const view = element?.ownerDocument.defaultView;
      if (indicatorMotion !== 'slide' || !element || !view) return;
      if (typeof view.ResizeObserver !== 'function' || typeof view.MutationObserver !== 'function') return;

      const tabSelector = '.om-tabs-trigger[role="tab"]';
      let measuredStyle: string | null = null;
      const update = () => {
        const tab = element.querySelector<HTMLElement>(`${tabSelector}[data-state="active"]`);
        const vertical = element.dataset.orientation === 'vertical';
        const length = vertical ? tab?.offsetHeight : tab?.offsetWidth;
        const offset = tab && offsetInList(tab, element, vertical);
        if (!length || offset === null) {
          element.removeAttribute('data-om-tabs-indicator-ready');
          return;
        }
        element.style.setProperty('--om-tabs-indicator-offset', `${offset}px`);
        element.style.setProperty('--om-tabs-indicator-scale', String(length));
        measuredStyle = element.getAttribute('style');
        element.setAttribute('data-om-tabs-indicator-ready', '');
      };
      const resize = new view.ResizeObserver(update);
      const watchSizes = () => {
        resize.disconnect();
        resize.observe(element);
        for (const tab of element.querySelectorAll(tabSelector)) resize.observe(tab);
      };
      const changes = new view.MutationObserver(records => {
        if (records.every(record => record.target === element && record.attributeName === 'style')
          && element.getAttribute('style') === measuredStyle) return;
        if (records.some(record => record.type === 'childList')) watchSizes();
        update();
      });

      watchSizes();
      changes.observe(element, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['class', 'style', 'dir', 'data-state', 'data-orientation'],
      });
      element.addEventListener('scroll', update, true);
      update();

      return () => {
        changes.disconnect();
        resize.disconnect();
        element.removeEventListener('scroll', update, true);
        element.removeAttribute('data-om-tabs-indicator-ready');
        element.style.removeProperty('--om-tabs-indicator-offset');
        element.style.removeProperty('--om-tabs-indicator-scale');
      };
    }, [element, indicatorMotion]);

    return <TabsPrimitive.List {...props} data-om-tabs-indicator={indicatorMotion} ref={indicatorMotion === 'slide' ? slidingRef : ref} className={cx('om-tabs-list', className)} />;
  },
);
TabsList.displayName = 'TabsList';
export const TabsTrigger = /* @__PURE__ */ forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>>(({ className, ...props }, ref) => <TabsPrimitive.Trigger {...props} ref={ref} className={cx('om-tabs-trigger', className)} />);
TabsTrigger.displayName = 'TabsTrigger';
export const TabsContent = /* @__PURE__ */ forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof TabsPrimitive.Content>>(({ className, ...props }, ref) => <TabsPrimitive.Content {...props} ref={ref} className={cx('om-tabs-content', className)} />);
TabsContent.displayName = 'TabsContent';
