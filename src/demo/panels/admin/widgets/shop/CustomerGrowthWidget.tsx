/** Customer growth chart widget (DEMO-DASHBOARD-002). */

import { LineChartWidget } from '../../../../../components/widgets/ChartWidget';
import {
  byMonth,
  monthLabels,
} from '../../../../lib/metrics';
import { type DemoRecord } from '../../../../types';

export function CustomerGrowthWidget({ customers }: { customers: DemoRecord[] }) {
  return (
    <LineChartWidget
      heading="Customer Growth"
      data={{
        labels: monthLabels(),
        datasets: [
          {
            label: 'New Customers',
            data: byMonth(customers, 'createdAt'),
            color: 'success',
            fill: true,
          },
        ],
      }}
    />
  );
}
