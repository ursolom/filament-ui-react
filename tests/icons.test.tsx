/**
 * Icon registry: Heroicons by default, any icon package via
 * registerIcons(). The Lucide/Tabler-shaped component below is a
 * `forwardRef` exotic component with extra optional props (`size`,
 * `strokeWidth`) — the shape those libraries ship — so this suite
 * fails at type-check time if the registry ever narrows back to
 * plain function components.
 */
import { forwardRef, type SVGProps } from 'react';
import { render } from '@testing-library/react';
import { HomeIcon } from '@heroicons/react/24/outline';
import { describe, expect, it } from 'vitest';
import { Icon, registerIcons } from '../src/components/primitives/Icon';

interface LucideLikeProps extends SVGProps<SVGSVGElement> {
  size?: string | number;
  absoluteStrokeWidth?: boolean;
}

const LucideLikeRocket = forwardRef<SVGSVGElement, LucideLikeProps>(
  function LucideLikeRocket({ size = 24, absoluteStrokeWidth, ...props }, ref) {
    void absoluteStrokeWidth;
    return (
      <svg ref={ref} width={size} height={size} data-lucide-like="rocket" {...props}>
        <path d="M12 2v20" />
      </svg>
    );
  },
);

const CustomBeaker = (props: SVGProps<SVGSVGElement>) => (
  <svg data-custom="beaker" {...props}>
    <path d="M9 3h6" />
  </svg>
);

describe('Icon registry', () => {
  it('renders a built-in Heroicon by default (no registration)', () => {
    const { container } = render(<Icon name="o-home" />);
    const svg = container.querySelector('svg.fi-icon');
    expect(svg).not.toBeNull();
    expect(container.querySelector('.fi-icon-unknown')).toBeNull();
  });

  it('renders a Lucide/Tabler-shaped forwardRef icon registered under a Filament name', () => {
    registerIcons({ outline: { RocketLaunchIcon: LucideLikeRocket } });
    const { container } = render(<Icon name="o-rocket-launch" size="lg" />);
    const svg = container.querySelector('svg[data-lucide-like="rocket"]');
    expect(svg).not.toBeNull();
    // The fi-icon size classes size the glyph, whatever the
    // library's own default width/height attributes say.
    expect(svg?.getAttribute('class')).toContain('fi-icon');
    expect(svg?.getAttribute('class')).toContain('fi-size-lg');
  });

  it('falls back across sets: an outline-only glyph answers a solid name', () => {
    registerIcons({ outline: { BeakerIcon: CustomBeaker } });
    const { container } = render(<Icon name="beaker" />);
    expect(container.querySelector('svg[data-custom="beaker"]')).not.toBeNull();
  });

  it('registering under a built-in name overrides the default glyph', () => {
    registerIcons({ outline: { HomeIcon: CustomBeaker } });
    try {
      const { container } = render(<Icon name="o-home" />);
      expect(container.querySelector('svg[data-custom="beaker"]')).not.toBeNull();
    } finally {
      registerIcons({ outline: { HomeIcon } });
    }
  });

  it('unknown names render a sized placeholder, never collapse', () => {
    const { container } = render(<Icon name="o-definitely-not-registered" />);
    const placeholder = container.querySelector('.fi-icon-unknown');
    expect(placeholder).not.toBeNull();
    expect(placeholder?.getAttribute('data-icon-unknown')).toBe(
      'o-definitely-not-registered',
    );
  });
});
