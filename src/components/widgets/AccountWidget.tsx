/**
 * AccountWidget — WIDGET-014
 *
 * Spec: 03-components/widgets/account-widget.md. Built-in dashboard greeting
 * card (panels package): Section → avatar + heading (welcome + user name) +
 * logout action. $sort=-3, $isLazy=false (VERIFIED §5). Guest/no user → not
 * rendered (§7); logout posts to the panel logout route (§8) — here the host
 * supplies onLogout.
 *
 * TODO-VERIFY: avatar size/layout and exact heading/logout copy require
 * reading account-widget.blade.php (§5 UNVERIFIED) — Avatar lg (40px),
 * "Welcome, {name}" heading and "Sign out" label are placeholders pending
 * that read; all are overridable props.
 */

import type { ReactNode } from 'react';
import { Avatar } from '../primitives/Avatar';
import { Button } from '../primitives/Button';
import { Section } from '../primitives/Section';
import { Widget } from './Widget';
import { ACCOUNT_WIDGET_SORT, type WidgetProps } from './types';

export interface AccountWidgetUser {
  name: string;
  avatarUrl?: string;
}

export interface AccountWidgetProps extends Omit<WidgetProps, 'children'> {
  /** Null/undefined (guest) → not rendered (WIDGET-014 §7). */
  user?: AccountWidgetUser | null;
  /** Custom heading override (translation/view override, §6). */
  heading?: ReactNode;
  /** Secondary line under the heading (e.g. the account email). */
  subline?: ReactNode;
  onLogout?: () => void;
  logoutLabel?: ReactNode;
  /** Extra actions beside logout. */
  actions?: ReactNode;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function AccountWidget({
  user,
  heading,
  subline,
  onLogout,
  logoutLabel = 'Sign out',
  actions,
  columnSpan = 1,
  sort = ACCOUNT_WIDGET_SORT,
  lazy = false,
  ...widgetProps
}: AccountWidgetProps) {
  if (!user) return null;

  return (
    <Widget columnSpan={columnSpan} sort={sort} lazy={lazy} {...widgetProps}>
      <Section className="fi-wi-account">
        <div className="fi-wi-account-content">
          {user.avatarUrl ? (
            <Avatar src={user.avatarUrl} alt={user.name} size="lg" />
          ) : (
            <span className="fi-wi-account-avatar-fallback" aria-hidden="true">
              {initials(user.name)}
            </span>
          )}
          <div className="fi-wi-account-heading-wrap">
            <h2 className="fi-wi-account-heading">
              {heading ?? `Welcome, ${user.name}`}
            </h2>
            {subline ? <div className="fi-wi-account-subline">{subline}</div> : null}
          </div>
          <div className="fi-wi-account-actions">
            {actions}
            {onLogout ? (
              <Button color="gray" size="sm" icon="arrow-right-start-on-rectangle" onClick={onLogout}>
                {logoutLabel}
              </Button>
            ) : null}
          </div>
        </div>
      </Section>
    </Widget>
  );
}
