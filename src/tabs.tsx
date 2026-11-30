import { forwardRef, useCallback, useEffect, useState, type ComponentPropsWithoutRef } from 'react';
import { cx } from './cx';
import * as TabsPrimitive from '@radix-ui/react-tabs';

export const Tabs = TabsPrimitive.Root;

type TabsListProps = ComponentPropsWithoutRef<typeof TabsPrimitive.List> & {
  indicatorMotion?: 'slide';
};

export const TabsList = /* @__PURE__ */ forwardRef<HTMLDivElement, TabsListProps>(
  ({ className, indicatorMotion, ...props }, ref) => {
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
      const update = () => {
        const tab = element.querySelector(`${tabSelector}[data-state="active"]`);
        const bounds = tab?.getBoundingClientRect();
        const vertical = element.dataset.orientation === 'vertical';
        const length = vertical ? bounds?.height : bounds?.width;
        if (!bounds || !length) {
          element.removeAttribute('data-om-tabs-indicator-ready');
          return;
        }
        const parent = element.getBoundingClientRect();
        const offset = vertical
          ? bounds.top - parent.top + element.scrollTop - element.clientTop
          : bounds.left - parent.left + element.scrollLeft - element.clientLeft;
        element.style.setProperty('--om-tabs-indicator-offset', `${offset}px`);
        element.style.setProperty('--om-tabs-indicator-scale', String(length));
        element.setAttribute('data-om-tabs-indicator-ready', '');
      };
      const resize = new view.ResizeObserver(update);
      const watchSizes = () => {
        resize.disconnect();
        resize.observe(element);
        for (const tab of element.querySelectorAll(tabSelector)) resize.observe(tab);
      };
      const changes = new view.MutationObserver(records => {
        if (records.some(record => record.type === 'childList')) watchSizes();
        update();
      });

      watchSizes();
      changes.observe(element, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-state', 'data-orientation'] });
      update();

      return () => {
        changes.disconnect();
        resize.disconnect();
        element.removeAttribute('data-om-tabs-indicator-ready');
        element.style.removeProperty('--om-tabs-indicator-offset');
        element.style.removeProperty('--om-tabs-indicator-scale');
      };
    }, [element, indicatorMotion]);

    return <TabsPrimitive.List {...props} ref={indicatorMotion === 'slide' ? slidingRef : ref} className={cx('om-tabs-list', className)} />;
  },
);
TabsList.displayName = 'TabsList';
export const TabsTrigger = /* @__PURE__ */ forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>>(({ className, ...props }, ref) => <TabsPrimitive.Trigger {...props} ref={ref} className={cx('om-tabs-trigger', className)} />);
TabsTrigger.displayName = 'TabsTrigger';
export const TabsContent = /* @__PURE__ */ forwardRef<HTMLDivElement, ComponentPropsWithoutRef<typeof TabsPrimitive.Content>>(({ className, ...props }, ref) => <TabsPrimitive.Content {...props} ref={ref} className={cx('om-tabs-content', className)} />);
TabsContent.displayName = 'TabsContent';
