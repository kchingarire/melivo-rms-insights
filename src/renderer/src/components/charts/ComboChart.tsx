import React from 'react'
import ReactECharts from 'echarts-for-react'
import { ChartDataPoint } from '../../../../shared/types'

interface ComboChartProps {
  data: ChartDataPoint[]
  title: string
}

export const ComboChart: React.FC<ComboChartProps> = ({ data, title }) => {
  const dates = data.map((d) => d.dateOrLabel)
  const turnovers = data.map((d) => d.turnover)
  const profits = data.map((d) => d.grossProfit)
  const margins = data.map((d) => d.marginPct)

  const options = {
    title: {
      text: title,
      textStyle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#f8fafc' // Slate 50
      }
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' },
      backgroundColor: 'rgba(15, 23, 42, 0.9)',
      borderColor: '#334155',
      textStyle: { color: '#f8fafc' }
    },
    legend: {
      data: ['Turnover', 'Gross Profit', 'Margin %'],
      textStyle: { color: '#cbd5e1' },
      bottom: 0
    },
    grid: {
      left: '3%',
      right: '3%',
      bottom: '10%',
      containLabel: true
    },
    xAxis: [
      {
        type: 'category',
        data: dates,
        axisPointer: { type: 'shadow' },
        axisLabel: { color: '#94a3b8' }
      }
    ],
    yAxis: [
      {
        type: 'value',
        name: 'Amount',
        nameTextStyle: { color: '#94a3b8' },
        axisLabel: {
          formatter: '${value}',
          color: '#94a3b8'
        },
        splitLine: {
          lineStyle: { color: '#334155' }
        }
      },
      {
        type: 'value',
        name: 'Margin %',
        min: 0,
        max: 100,
        nameTextStyle: { color: '#94a3b8' },
        axisLabel: {
          formatter: '{value} %',
          color: '#94a3b8'
        },
        splitLine: { show: false }
      }
    ],
    series: [
      {
        name: 'Turnover',
        type: 'bar',
        itemStyle: { color: '#3b82f6', borderRadius: [4, 4, 0, 0] },
        data: turnovers,
        tooltip: {
          valueFormatter: (value: any) => Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        }
      },
      {
        name: 'Gross Profit',
        type: 'bar',
        itemStyle: { color: '#10b981', borderRadius: [4, 4, 0, 0] },
        data: profits,
        tooltip: {
          valueFormatter: (value: any) => Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        }
      },
      {
        name: 'Margin %',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        itemStyle: { color: '#f59e0b' },
        data: margins,
        tooltip: {
          valueFormatter: (value: any) => Number(value).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' %'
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
