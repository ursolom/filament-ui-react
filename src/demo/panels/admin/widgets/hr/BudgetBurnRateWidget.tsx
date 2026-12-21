/** Budget burn rate chart widget (DEMO-DASHBOARD-003). */

import { LineChartWidget } from '../../../../../components/widgets/ChartWidget';
import { monthLabels } from '../../../../lib/metrics';

export function BudgetBurnRateWidget({ budget, spent }: { budget: number; spent: number }) {
  return (
    <LineChartWidget
      heading="Budget Burn Rate"
      data={{
        labels: monthLabels(),
        datasets: [
          {
            label: 'Budget',
            data: monthLabels().map((_, i) =>
              Math.round((budget / 12) * (i + 1)),
            ),
            color: 'gray',
            borderDash: [5, 5],
          },
          {
            label: 'Cumulative Expenses',
            color: 'danger',
            data: monthLabels().map((_, i) =>
              Math.round((spent / 12) * (i + 1)),
            ),
            fill: true,
          },
        ],
      }}
    />
  );
}
