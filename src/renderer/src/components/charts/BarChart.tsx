import React from 'react'
import ReactECharts from 'echarts-for-react'

interface BarChartProps {
  data: { name: string; quantity: number }[]
  title: string
}

export const BarChart: React.FC<BarChartProps> = ({ data, title }) => {
  const names = data.map((d) => d.name).reverse()
  const quantities = data.map((d) => d.quantity).reverse()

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
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      },
      backgroundColor: 'rgba(15, 23, 42, 0.9)',
      borderColor: '#334155',
      textStyle: { color: '#f8fafc' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      axisLabel: { color: '#94a3b8' },
      splitLine: {
        lineStyle: { color: '#334155' }
      }
    },
    yAxis: {
      type: 'category',
      data: names,
      axisLabel: { color: '#cbd5e1' },
      axisTick: { show: false }
    },
    series: [
      {
        name: 'Quantity',
        type: 'bar',
        data: quantities,
        itemStyle: {
          color: '#8b5cf6',
          borderRadius: [0, 4, 4, 0]
        },
        tooltip: {
          valueFormatter: (value: any) => Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        }
      }
    ]
  }

  return (
    <div className="w-full h-full min-h-[300px]">
      <ReactECharts option={options} style={{ height: '100%', width: '100%' }} />
    </div>
  )
}
