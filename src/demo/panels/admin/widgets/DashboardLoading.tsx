/** Widget loading placeholders while simulated data latency runs. */

import { LoadingSection } from '../../../../components/primitives';
import { WidgetGrid } from '../../../../components/widgets/Widget';

/** Widget loading placeholders while simulated data latency runs. */
export function DashboardLoading() {
  return (
    <div aria-busy="true" data-testid="dashboard-loading">
      <WidgetGrid columns={{ default: 1, lg: 2 }}>
        <LoadingSection height="10rem" label="Loading…" />
        <LoadingSection height="10rem" label="Loading…" />
        <div className="fi-demo-widget-full">
          <LoadingSection height="16rem" label="Loading…" />
        </div>
      </WidgetGrid>
    </div>
  );
}
