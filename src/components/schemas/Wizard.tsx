/**
 * Wizard (+ Step definition) — SCHEMA-008-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/Wizard.php (602 lines)
 * - packages/schemas/src/Components/Wizard/Step.php (216 lines)
 * - packages/schemas/resources/css/components/wizard.css (177 lines)
 * - packages/schemas/resources/js/components/wizard.js (200 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Uncontained header: rounded-xl bg-white shadow-xs ring-1 ring-gray-950/5 (dark gray-900 / white/10).
 * - Contained: whole wizard is card; header border-b border-gray-200 dark:border-white/10.
 * - Header grid: md:grid-flow-col md:overflow-x-auto; non-active steps hidden md:flex (mobile shows active only).
 * - Step circle: size-10 rounded-full; completed bg-primary-600/500 white icon;
 *   active border-2 border-primary-600/500; upcoming border gray-300/600.
 * - Step separator chevron SVG: absolute end-0 h-full w-5 text-gray-200 dark:text-white/5, RTL rotated.
 * - Footer: flex items-center justify-between gap-x-3; uncontained mt-6, contained px-6 pb-6.
 *
 * INFERRED / TODO-VERIFY:
 * - Exact click-to-jump rules and validation hook order (UNVERIFIED per §13).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon PRIM-012-001) & Button (PRIM-005-001) only. Tokens only.
 */

import {
  useCallback,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Button } from '../primitives/Button';
import { Icon, type IconName } from '../primitives/Icon';
import { resolveGridProps } from './gridUtils';
import {
  MaybeSchemaCol,
  resolveDisabled,
  resolveVisibility,
  SchemaContext,
  useSchema,
} from './schema';
import type {
  ColumnsConfig,
  SchemaComponentBaseProps,
  SchemaVisibilityProp,
} from './types';

export interface WizardStepDefinition {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: IconName;
  completedIcon?: IconName;
  content: ReactNode;
  hidden?: SchemaVisibilityProp;
  visible?: SchemaVisibilityProp;
  columns?: ColumnsConfig;
  gap?: boolean;
  dense?: boolean;
  /** Optional validation hook invoked before advancing from this step */
  validate?: () => boolean | Promise<boolean>;
  beforeValidation?: () => void | Promise<void>;
  afterValidation?: () => void | Promise<void>;
}

export interface SchemaWizardProps extends Omit<SchemaComponentBaseProps, 'children'> {
  steps: WizardStepDefinition[];
  /** Controlled 0-based active step index */
  activeStep?: number;
  /** Initial uncontrolled 0-based active step index (default 0) */
  defaultActiveStep?: number;
  /** Called when active step index changes */
  onStepChange?: (index: number) => void;
  /** Allows jumping ahead to any step via header buttons */
  skippable?: boolean;
  /** Contained card chrome around header, panel, and footer (default false) */
  contained?: boolean;
  /** Hides the step header bar (default false) */
  hiddenHeader?: boolean;
  /** Persist active step in URL query string */
  persistInQueryString?: boolean;
  queryStringKey?: string;
  /** Labels for built-in navigation buttons */
  previousLabel?: ReactNode;
  nextLabel?: ReactNode;
  submitLabel?: ReactNode;
  cancelLabel?: ReactNode;
  /** Submit handler on last step */
  onSubmit?: () => void | Promise<void>;
  /** Optional cancel handler (shows Cancel button when provided) */
  onCancel?: () => void;
}

function readQueryStep(key: string): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return new URLSearchParams(window.location.search).get(key);
  } catch {
    return null;
  }
}

export function Wizard({
  id,
  className = '',
  steps,
  activeStep: controlledActiveStep,
  defaultActiveStep = 0,
  onStepChange,
  skippable = false,
  contained = false,
  hiddenHeader = false,
  persistInQueryString = false,
  queryStringKey = 'step',
  previousLabel = 'Back',
  nextLabel = 'Next',
  submitLabel = 'Submit',
  cancelLabel = 'Cancel',
  onSubmit,
  onCancel,
  hidden,
  visible,
  hiddenOn,
  visibleOn,
  disabled,
  disabledOn,
  columnSpan,
  columnSpanFull,
  columnStart,
  columnOrder,
  maxWidth,
  growable,
  liberatedFromContainerGrid,
}: SchemaWizardProps) {
  const parent = useSchema();
  const baseId = useId();

  const isVisible = resolveVisibility({
    hidden,
    visible,
    hiddenOn,
    visibleOn,
    utilities: parent.utilities,
  });

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: parent.disabled,
    utilities: parent.utilities,
  });

  const visibleSteps = useMemo(
    () =>
      steps.filter((step) =>
        resolveVisibility({
          hidden: step.hidden,
          visible: step.visible,
          utilities: parent.utilities,
        })
      ),
    [steps, parent.utilities]
  );

  const [uncontrolledIndex, setUncontrolledIndex] = useState<number>(() => {
    if (persistInQueryString) {
      const fromUrl = readQueryStep(queryStringKey);
      if (fromUrl) {
        const idx = steps.findIndex((s) => s.id === fromUrl);
        if (idx >= 0) return idx;
      }
    }
    return Math.max(0, Math.min(defaultActiveStep, Math.max(0, steps.length - 1)));
  });

  const [validating, setValidating] = useState(false);

  const rawIndex = controlledActiveStep ?? uncontrolledIndex;
  const activeIndex = Math.max(
    0,
    Math.min(rawIndex, Math.max(0, visibleSteps.length - 1))
  );

  const goToStep = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(index, visibleSteps.length - 1));
      if (controlledActiveStep === undefined) {
        setUncontrolledIndex(clamped);
      }
      onStepChange?.(clamped);

      if (persistInQueryString && typeof window !== 'undefined') {
        try {
          const url = new URL(window.location.href);
          const stepId = visibleSteps[clamped]?.id;
          if (stepId) {
            url.searchParams.set(queryStringKey, stepId);
            window.history.replaceState(null, '', url.toString());
          }
        } catch {
          // Ignore URL errors in sandboxed frames
        }
      }
    },
    [controlledActiveStep, onStepChange, persistInQueryString, queryStringKey, visibleSteps]
  );

  const handleNext = async () => {
    if (isDisabled || validating) return;
    const current = visibleSteps[activeIndex];
    if (!current) return;

    setValidating(true);
    try {
      await current.beforeValidation?.();
      if (current.validate) {
        const ok = await current.validate();
        if (!ok) {
          return;
        }
      }
      await current.afterValidation?.();

      if (activeIndex < visibleSteps.length - 1) {
        goToStep(activeIndex + 1);
      } else {
        await onSubmit?.();
      }
    } finally {
      setValidating(false);
    }
  };

  const handlePrevious = () => {
    if (isDisabled || validating || activeIndex <= 0) return;
    goToStep(activeIndex - 1);
  };

  const handleHeaderClick = (targetIndex: number) => {
    if (isDisabled || validating) return;
    // INFERRED / TODO-VERIFY exact click-to-jump rules
    if (targetIndex < activeIndex || skippable) {
      goToStep(targetIndex);
    }
  };

  if (!isVisible || visibleSteps.length === 0) {
    return null;
  }

  const isFirst = activeIndex === 0;
  const isLast = activeIndex === visibleSteps.length - 1;

  const classes = [
    'fi-sc-wizard',
    contained ? 'fi-contained' : '',
    hiddenHeader ? 'fi-sc-wizard-header-hidden' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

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
      <div id={id} className={classes}>
        <ol className="fi-sc-wizard-header" role="list">
          {visibleSteps.map((step, index) => {
            const state: 'completed' | 'active' | 'upcoming' =
              index < activeIndex
                ? 'completed'
                : index === activeIndex
                  ? 'active'
                  : 'upcoming';

            const canClick =
              !isDisabled && !validating && (state === 'completed' || skippable);

            return (
              <li
                key={step.id}
                className={`fi-sc-wizard-header-step fi-${state}`.trim()}
              >
                <button
                  type="button"
                  disabled={!canClick}
                  aria-current={state === 'active' ? 'step' : undefined}
                  aria-controls={`${baseId}-step-${step.id}`}
                  onClick={() => handleHeaderClick(index)}
                  className="fi-sc-wizard-header-step-btn"
                >
                  <div className="fi-sc-wizard-header-step-icon-ctn">
                    {state === 'completed' ? (
                      <Icon name={step.completedIcon ?? 'check'} size="md" />
                    ) : step.icon ? (
                      <Icon name={step.icon} size="md" />
                    ) : (
                      <span>{String(index + 1).padStart(2, '0')}</span>
                    )}
                  </div>

                  <div className="fi-sc-wizard-header-step-text">
                    <span className="fi-sc-wizard-header-step-label">
                      {step.label}
                    </span>
                    {step.description && (
                      <span className="fi-sc-wizard-header-step-description">
                        {step.description}
                      </span>
                    )}
                  </div>
                </button>

                {index < visibleSteps.length - 1 && (
                  <svg
                    viewBox="0 0 22 80"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="fi-sc-wizard-header-step-separator"
                  >
                    <path
                      d="M0 -2L20 40L0 82"
                      vectorEffect="non-scaling-stroke"
                      stroke="currentColor"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </li>
            );
          })}
        </ol>

        {visibleSteps.map((step, index) => {
          const active = index === activeIndex;
          const panelColumns = step.columns;
          const gridConfig =
            panelColumns !== undefined ? resolveGridProps(panelColumns, 1) : null;
          const stepGap = step.gap ?? parent.gap;
          const stepDense = step.dense ?? parent.dense;

          return (
            <div
              key={step.id}
              id={`${baseId}-step-${step.id}`}
              role="tabpanel"
              aria-hidden={!active}
              className={`fi-sc-wizard-step ${active ? 'fi-active' : ''}`.trim()}
            >
              <SchemaContext.Provider
                value={{
                  ...parent,
                  disabled: isDisabled,
                  columns: panelColumns ?? parent.columns,
                  gap: stepGap,
                  dense: stepDense,
                }}
              >
                {gridConfig ? (
                  <div className="fi-grid-ctn">
                    <div
                      className={[
                        'fi-sc',
                        'fi-grid',
                        stepGap ? 'fi-sc-has-gap' : '',
                        stepDense ? 'fi-sc-dense' : '',
                        gridConfig.className,
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      style={gridConfig.style}
                    >
                      {step.content}
                    </div>
                  </div>
                ) : (
                  <div
                    className={[
                      'fi-sc',
                      'flex flex-col',
                      stepGap ? 'fi-sc-has-gap' : '',
                      stepDense ? 'fi-sc-dense' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {step.content}
                  </div>
                )}
              </SchemaContext.Provider>
            </div>
          );
        })}

        <div className="fi-sc-wizard-footer">
          <div className="flex items-center gap-x-3">
            {!isFirst && (
              <Button
                color="gray"
                outlined
                disabled={isDisabled || validating}
                onClick={handlePrevious}
              >
                {previousLabel}
              </Button>
            )}
            {onCancel && (
              <Button
                color="gray"
                outlined
                disabled={isDisabled || validating}
                onClick={onCancel}
              >
                {cancelLabel}
              </Button>
            )}
          </div>

          <div className="flex items-center gap-x-3">
            <Button
              color="primary"
              loading={validating}
              disabled={isDisabled}
              onClick={handleNext}
            >
              {isLast ? submitLabel : nextLabel}
            </Button>
          </div>
        </div>
      </div>
    </MaybeSchemaCol>
  );
}
