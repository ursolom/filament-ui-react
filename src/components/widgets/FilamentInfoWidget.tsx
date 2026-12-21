/**
 * FilamentInfoWidget — WIDGET-015
 *
 * Spec: 03-components/widgets/filament-info-widget.md. Built-in card showing
 * Filament version + links (docs/GitHub), panels package, $sort=-2,
 * $isLazy=false (VERIFIED §5). Usually removed in production apps (§6);
 * kept for demo parity (§10).
 *
 * TODO-VERIFY: exact layout, copy and link URLs require reading
 * filament-info-widget.blade.php (§5 UNVERIFIED) — defaults below are
 * placeholders pending that read; version is host-supplied (original reads
 * the installed package version, §8).
 */

import type { ReactNode } from 'react';
import { Icon } from '../primitives/Icon';
import { Section } from '../primitives/Section';
import { Widget } from './Widget';
import { FILAMENT_INFO_WIDGET_SORT, type WidgetProps } from './types';

export interface FilamentInfoLink {
  label: ReactNode;
  href: string;
  icon?: string;
}

export interface FilamentInfoWidgetProps extends Omit<WidgetProps, 'children'> {
  /** Installed Filament version, e.g. '5.0.0' (host-supplied). */
  version?: string;
  heading?: ReactNode;
  links?: FilamentInfoLink[];
}

// TODO-VERIFY: default link targets/labels (blade not yet read).
const DEFAULT_LINKS: FilamentInfoLink[] = [
  { label: 'Documentation', href: 'https://filamentphp.com/docs', icon: 'book-open' },
  { label: 'GitHub', href: 'https://github.com/filamentphp/filament', icon: 'code-bracket' },
];

export function FilamentInfoWidget({
  version,
  heading = 'filament',
  links = DEFAULT_LINKS,
  columnSpan = 1,
  sort = FILAMENT_INFO_WIDGET_SORT,
  lazy = false,
  ...widgetProps
}: FilamentInfoWidgetProps) {
  return (
    <Widget columnSpan={columnSpan} sort={sort} lazy={lazy} {...widgetProps}>
      <Section className="fi-wi-filament-info">
        <div className="fi-wi-filament-info-content">
          <div className="fi-wi-filament-info-heading">
            <h2>{heading}</h2>
            {version ? <span className="fi-wi-filament-info-version">v{version}</span> : null}
          </div>
          <div className="fi-wi-filament-info-actions">
            {links.map((link, i) => (
              <a
                key={i}
                className="fi-wi-filament-info-link"
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {link.icon ? <Icon name={`o-${link.icon}`} size="sm" /> : null}
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </Section>
    </Widget>
  );
}
