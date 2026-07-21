import React from 'react'
import ReactECharts from 'echarts-for-react'

interface DonutChartProps {
  data: { name: string; profit: number }[]
  title: string
  valueLabel?: string
}

export const DonutChart: React.FC<DonutChartProps> = ({ data, title, valueLabel = 'Value' }) => {
  const chartData = data.map((d) => ({
    name: d.name,
    value: d.profit
  }))

  const options = {
    title: {
      text: title,
      textStyle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#f8fafc'
      }
    },
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(15, 23, 42, 0.9)',
      borderColor: '#334155',
      textStyle: { color: '#f8fafc' },
      formatter: (params: any) => {
        const val = Number(params.value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        return `${params.seriesName} <br/>${params.name}: $${val} (${params.percent}%)`;
      }
    },
    legend: {
      type: 'scroll',
      orient: 'horizontal',
      bottom: 'bottom',
      textStyle: { color: '#cbd5e1' }
    },
    series: [
      {
        name: valueLabel,
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#0f172a',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: '14',
            fontWeight: 'bold',
            color: '#f8fafc'
          }
        },
        labelLine: {
          show: false
        },
        data: chartData
      }
    ]
  }

  return (
    <div className="w-full h-full min-h-[300px]">
      <ReactECharts option={options} style={{ height: '100%', width: '100%' }} />
    </div>
  )
}
