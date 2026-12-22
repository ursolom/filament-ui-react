/**
 * Tables barrel — TABLE-001..004, TABLE-COLUMN-001..018, TABLE-FILTER-001..007
 * Engine (DataTable), column cell renderers, filter form/predicates/indicators.
 */

// Register this category's Heroicons (tree-shakeable named imports).
import './icon-registry';

export { DataTable } from './DataTable';
export {
  columnLabel,
  isLayoutColumn,
  leafColumns,
  renderColumnCell,
} from './columns';
export {
  activeFilterCount,
  applyFilters,
  FilterForm,
  filterIndicators,
  type FilterFormProps,
} from './filters';
export * from './types';
