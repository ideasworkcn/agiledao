import { memo } from 'react';
import { ResponsiveBar } from '@nivo/bar';

interface BarChartProps {
  velocityData: Array<{ name: string; count: number }>;
  height?: number;
}

const BarChart = memo(({ velocityData, height = 300 }: BarChartProps) => {
  return (
    <div className={`h-[${height}px] w-full `}>
      <ResponsiveBar
        data={velocityData}
        keys={["count"]}
        indexBy="name"
        margin={{ top: 50, right: 50, bottom: 50, left: 60 }}
        padding={velocityData.length < 5 ? 0.6 : 0.3}
        valueScale={{ type: 'linear' }}
        indexScale={{ type: 'band', round: true }}
        colors={{ scheme: 'nivo' }}
        borderColor={{
          from: 'color',
          modifiers: [['darker', 1.6]]
        }}
        axisTop={null}
        axisRight={null}
        axisBottom={{
          tickSize: 5,
          tickPadding: 5,
          tickRotation: -45,
          legend: '里程阶段',
          legendPosition: 'middle',
          legendOffset: 10
        }}
        axisLeft={{
          tickSize: 5,
          tickPadding: 5,
          tickRotation: 0,
          legend: '所用时间（h）',
          legendPosition: 'middle',
          legendOffset: -50
        }}
        labelSkipWidth={12}
        labelSkipHeight={12}
        labelTextColor={{
          from: 'color',
          modifiers: [['darker', 1.6]]
        }}
        role="application"
        ariaLabel="Sprint velocity chart"
        barAriaLabel={e => `${e.id}: ${e.formattedValue} in Sprint: ${e.indexValue}`}
        tooltip={({  value, indexValue }) => (
          <div style={{ padding: 12, background: '#fff', border: '1px solid #ccc' }}>
            <strong>{indexValue}</strong><br />
            所用时间: {value}小时<br />
          </div>
        )}
      />
    </div>
  );
});

BarChart.displayName = "BarChart";

export default BarChart;