/**
 * PANEL-013 — Import / Export UI Surfaces
 *
 * Spec: 03-components/panels/import-export-ui.md
 * §3 panel-level surfaces are actions (owned by actions section):
 * ImportAction modal (upload CSV, column mapping, options),
 * ExportAction modal (column selection), completion via database
 * notifications + download. Documented here only as page integration
 * points.
 * §4 header/table action button → modal form → queued job → database
 * notification with download link.
 * §6 Importer/Exporter classes define columns/options; max rows,
 * column mapping defaults. §7 upload validation errors; job progress
 * via notifications. §8 requires database notifications for
 * completion alerts (demo enabled).
 * §10 React translation: modal forms + job status polling /
 * notification; file download endpoint.
 * Demo (§11): CategoryImporter (Blog+Shop), Author/Brand exporters,
 * used on Manage/List pages — template only, no Demo screens.
 *
 * The modals themselves are the actions presets (importAction /
 * exportAction / exportBulkAction); this module provides the page
 * integration surfaces: action factories bound to importer/exporter
 * definitions, a toolbar component, and the queued-job status /
 * completion-download surface. Job execution and the download
 * endpoint are host contracts — no backend is invented.
 * TODO-VERIFY: exact importer column-mapping UI and max-rows defaults
 * (actions section already flags the mapping UI).
 */

import type { ReactNode } from 'react';
import { ActionRenderer } from '../actions/Action';
import {
  exportAction,
  exportBulkAction,
  importAction,
} from '../actions/presets';
import type { ActionDef, ActionRunContext } from '../actions/types';
import { Badge } from '../primitives/Badge';
import { Button } from '../primitives/Button';
import { Callout } from '../primitives/Callout';
import { EmptyState } from '../primitives/EmptyState';
import { LoadingIndicator } from '../primitives/LoadingIndicator';
import { Section } from '../primitives/Section';

/** Importer class definition as data (§6). */
export interface ImporterDefinition {
  id: string;
  label?: string;
  columns: { value: string; label: string }[];
  /** Max rows per import; host-enforced. TODO-VERIFY default. */
  maxRows?: number;
  onDownloadExample?: () => void;
}

/** Exporter class definition as data (§6). */
export interface ExporterDefinition {
  id: string;
  label?: string;
  columns: { value: string; label: string }[];
  formats?: ('csv' | 'xlsx')[];
}

/** ImportAction bound to an importer definition (page header action). */
export function panelImportAction<Row = unknown>(
  importer: ImporterDefinition,
  options: {
    modelLabel?: string;
    modelLabelPlural?: string;
    onRun?: (ctx: ActionRunContext<Row>) => void | Promise<void>;
    overrides?: Partial<ActionDef<Row>>;
  } = {},
): ActionDef<Row> {
  return importAction<Row>({
    modelLabel: options.modelLabel,
    modelLabelPlural: options.modelLabelPlural,
    columns: importer.columns,
    onDownloadExample: importer.onDownloadExample,
    onRun: options.onRun,
    overrides: options.overrides,
  });
}

/** ExportAction bound to an exporter definition (page header action). */
export function panelExportAction<Row = unknown>(
  exporter: ExporterDefinition,
  options: {
    modelLabel?: string;
    modelLabelPlural?: string;
    onRun?: (ctx: ActionRunContext<Row>) => void | Promise<void>;
    overrides?: Partial<ActionDef<Row>>;
  } = {},
): ActionDef<Row> {
  return exportAction<Row>({
    modelLabel: options.modelLabel,
    modelLabelPlural: options.modelLabelPlural,
    columns: exporter.columns,
    formats: exporter.formats,
    onRun: options.onRun,
    overrides: options.overrides,
  });
}

/** ExportBulkAction bound to an exporter (table bulk action). */
export function panelExportBulkAction<Row = unknown>(
  exporter: ExporterDefinition,
  options: {
    modelLabel?: string;
    modelLabelPlural?: string;
    onRun?: (ctx: ActionRunContext<Row>) => void | Promise<void>;
    overrides?: Partial<ActionDef<Row>>;
  } = {},
): ActionDef<Row> {
  return exportBulkAction<Row>({
    modelLabel: options.modelLabel,
    modelLabelPlural: options.modelLabelPlural,
    columns: exporter.columns,
    formats: exporter.formats,
    onRun: options.onRun,
    overrides: options.overrides,
  });
}

export interface ImportExportToolbarProps<Row = unknown> {
  importer?: ImporterDefinition;
  exporter?: ExporterDefinition;
  modelLabel?: string;
  modelLabelPlural?: string;
  onImport?: (ctx: ActionRunContext<Row>) => void | Promise<void>;
  onExport?: (ctx: ActionRunContext<Row>) => void | Promise<void>;
  /** Extra actions slot rendered after import/export. */
  children?: ReactNode;
}

/** Header integration point (§4): import/export buttons for a page. */
export function ImportExportToolbar<Row = unknown>({
  importer,
  exporter,
  modelLabel,
  modelLabelPlural,
  onImport,
  onExport,
  children,
}: ImportExportToolbarProps<Row>) {
  return (
    <div className="fi-import-export-toolbar">
      {importer && (
        <ActionRenderer
          def={panelImportAction<Row>(importer, {
            modelLabel,
            modelLabelPlural,
            onRun: onImport,
          })}
        />
      )}
      {exporter && (
        <ActionRenderer
          def={panelExportAction<Row>(exporter, {
            modelLabel,
            modelLabelPlural,
            onRun: onExport,
          })}
        />
      )}
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Queued job status + completion download (§4/§7/§8)                  */
/* ------------------------------------------------------------------ */

export type ImportExportJobStatus =
  | 'queued'
  | 'processing'
  | 'completed'
  | 'failed';

export interface ImportExportJob {
  id: string;
  kind: 'import' | 'export';
  label: string;
  status: ImportExportJobStatus;
  /** Rows processed / total, when the host reports progress (§7). */
  processedRows?: number;
  totalRows?: number;
  /** Failure detail / upload validation summary (§7). */
  error?: string;
  /** Download endpoint for a completed export (§10). */
  downloadUrl?: string;
  downloadLabel?: string;
  createdAt?: string;
}

const STATUS_BADGE: Record<
  ImportExportJobStatus,
  { label: string; color: 'gray' | 'info' | 'success' | 'danger' }
> = {
  queued: { label: 'Queued', color: 'gray' },
  processing: { label: 'Processing', color: 'info' },
  completed: { label: 'Completed', color: 'success' },
  failed: { label: 'Failed', color: 'danger' },
};

export interface ImportExportJobsProps {
  jobs: ImportExportJob[];
  heading?: ReactNode;
  description?: ReactNode;
  /** Polling is host-driven; this only surfaces the refresh affordance. */
  onRefresh?: () => void;
  isRefreshing?: boolean;
  emptyHeading?: ReactNode;
  className?: string;
}

/**
 * Job status surface mirroring the database-notification completion
 * flow (§8): queued → processing → completed (download) / failed.
 * Rendering it does not replace database notifications; it is the
 * in-page integration point for hosts that list jobs.
 */
export function ImportExportJobs({
  jobs,
  heading = 'Imports & exports',
  description,
  onRefresh,
  isRefreshing = false,
  emptyHeading = 'No imports or exports yet',
  className = '',
}: ImportExportJobsProps) {
  return (
    <Section
      heading={heading}
      description={description}
      className={className}
      afterHeader={
        onRefresh ? (
          <Button
            size="sm"
            color="gray"
            icon="o-arrow-path"
            loading={isRefreshing}
            onClick={onRefresh}
          >
            Refresh
          </Button>
        ) : undefined
      }
    >
      {jobs.length === 0 ? (
        <EmptyState
          heading={emptyHeading}
          icon="o-arrow-up-tray"
          iconColor="gray"
          contained={false}
        />
      ) : (
        <ul className="fi-import-export-jobs">
          {jobs.map((job) => {
            const badge = STATUS_BADGE[job.status];
            const progress =
              job.totalRows && job.totalRows > 0
                ? Math.min(
                    100,
                    Math.round(
                      ((job.processedRows ?? 0) / job.totalRows) * 100,
                    ),
                  )
                : undefined;
            return (
              <li key={job.id} className="fi-import-export-job">
                <div className="fi-import-export-job-main">
                  <span className="fi-import-export-job-label">
                    {job.label}
                  </span>
                  <Badge color={badge.color} size="sm">
                    {badge.label}
                  </Badge>
                  {(job.status === 'queued' ||
                    job.status === 'processing') && <LoadingIndicator />}
                </div>
                {progress !== undefined && job.status === 'processing' && (
                  <div
                    className="fi-import-export-progress"
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="fi-import-export-progress-bar"
                      style={{ inlineSize: `${progress}%` }}
                    />
                  </div>
                )}
                {job.error && (
                  <Callout color="danger" icon="o-exclamation-circle">
                    {job.error}
                  </Callout>
                )}
                {job.status === 'completed' && job.downloadUrl && (
                  <Button
                    size="sm"
                    color="gray"
                    icon="o-arrow-down-tray"
                    href={job.downloadUrl}
                  >
                    {job.downloadLabel ?? 'Download'}
                  </Button>
                )}
                {job.createdAt && (
                  <span className="fi-import-export-job-date">
                    {job.createdAt}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Section>
  );
}
