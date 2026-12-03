import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cx } from './cx';

export type SummaryListItem = {
  id: string;
  label: ReactNode;
  value: ReactNode;
  action?: ReactNode;
};

export type SummaryListProps = Omit<ComponentPropsWithoutRef<'dl'>, 'children'> & {
  items: readonly SummaryListItem[];
};

export const SummaryList = forwardRef<HTMLDListElement, SummaryListProps>(({ items, className, ...props }, ref) => (
  <dl {...props} ref={ref} className={cx('om-summary-list', className)}>
    {items.map(item => (
      <div className="om-summary-list-row" key={item.id}>
        <dt>{item.label}</dt>
        <dd>
          <div>{item.value}</div>
          {item.action != null && <div className="om-summary-list-action">{item.action}</div>}
        </dd>
      </div>
    ))}
  </dl>
));
SummaryList.displayName = 'SummaryList';
