/**
 * JsComponent — SCHEMA-023-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/JsComponent.php (50 lines)
 * - packages/schemas/src/Components/Concerns/HasJsRenderer.php (92 lines)
 * - packages/schemas/resources/js/components/js-component.js (71 lines)
 * - packages/support/resources/css/components/async-component.css (25 lines)
 *
 * NOTE: Production packages/* infrastructure — NOT experimental ui/ React frontend.
 *
 * INFERRED — NOT EXPLICITLY DEFINED IN SOURCE:
 * - .fi-async-component container with loading placeholder, content mount, and error boundary.
 * - Loading placeholder centered; error message danger-colored with icon.
 *
 * UNVERIFIED / TODO-VERIFY:
 * - Exact Filament JS renderer registration protocol and state-binding contract (§13).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon PRIM-012-001) & LoadingPlaceholder (PRIM-022-001). Tokens only.
 */

import {
  Component,
  Suspense,
  type ComponentType,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { Icon } from '../primitives/Icon';
import { LoadingPlaceholder } from '../primitives/LoadingPlaceholder';
import { MaybeSchemaCol, resolveVisibility, useSchema } from './schema';
import type { SchemaComponentBaseProps } from './types';

export interface JsComponentRendererProps {
  config: unknown;
  value?: unknown;
  onChange?: (value: unknown) => void;
}

export interface JsComponentProps
  extends Omit<SchemaComponentBaseProps, 'children'> {
  /** Client-rendered widget component */
  renderer: ComponentType<JsComponentRendererProps>;
  /** Configuration passed to the renderer */
  config?: unknown;
  /** Optional controlled value */
  value?: unknown;
  /** Optional change handler */
  onChange?: (value: unknown) => void;
  /** Optional loading fallback */
  fallback?: ReactNode;
  /** Optional explicit loading state */
  loading?: boolean;
  /** Optional explicit error message */
  error?: ReactNode;
}

interface BoundaryState {
  hasError: boolean;
  message: string;
}

class JsComponentErrorBoundary extends Component<
  { children: ReactNode; resetKey?: unknown },
  BoundaryState
> {
  state: BoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return {
      hasError: true,
      message: error.message || 'Component failed to render.',
    };
  }

  componentDidUpdate(prevProps: { resetKey?: unknown }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: '' });
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error('[JsComponent SCHEMA-023-001] Renderer error:', error, info);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fi-async-component-error" role="alert">
          <Icon name="o-exclamation-circle" size="md" />
          <span>{this.state.message}</span>
        </div>
      );
    }
    return this.props.children;
  }
}

export function JsComponent({
  id,
  className = '',
  renderer: Renderer,
  config,
  value,
  onChange,
  fallback,
  loading = false,
  error,
  hidden,
  visible,
  hiddenOn,
  visibleOn,
  columnSpan,
  columnSpanFull,
  columnStart,
  columnOrder,
  maxWidth,
  growable,
  liberatedFromContainerGrid,
}: JsComponentProps) {
  const { utilities } = useSchema();

  const isVisible = resolveVisibility({
    hidden,
    visible,
    hiddenOn,
    visibleOn,
    utilities,
  });

  if (!isVisible) {
    return null;
  }

  const loadingNode = (
    <div className="fi-async-component-loading" role="status">
      {fallback ?? <LoadingPlaceholder centered label="Loading widget…" />}
    </div>
  );

  return (
    <MaybeSchemaCol
      columnSpan={columnSpan}
      columnSpanFull={columnSpanFull}
      columnStart={columnStart}
      columnOrder={columnOrder}
      maxWidth={maxWidth}
      growable={growable}
      liberatedFromContainerGrid={liberatedFromContainerGrid}
    >
      <div id={id} className={`fi-async-component ${className}`.trim()}>
        {error ? (
          <div className="fi-async-component-error" role="alert">
            <Icon name="o-exclamation-circle" size="md" />
            <span>{error}</span>
          </div>
        ) : loading ? (
          loadingNode
        ) : (
          <JsComponentErrorBoundary resetKey={Renderer}>
            <Suspense fallback={loadingNode}>
              <div className="fi-async-component-content">
                <Renderer config={config} value={value} onChange={onChange} />
              </div>
            </Suspense>
          </JsComponentErrorBoundary>
        )}
      </div>
    </MaybeSchemaCol>
  );
}
