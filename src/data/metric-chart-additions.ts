import type { LibraryAddition } from './library-additions'

const base = {
  sourcePath:'src/design-system/primitives/MetricCharts/index.tsx',
  category:'data' as const,
  group:'图表',
  tokens:['surface-primary','text-primary','text-secondary','border-default','brand-primary','radius-container','spacing-4','spacing-8','spacing-12','spacing-16','motion-duration-fast'],
  motion:'数据到达后立即显示真实位置。展开明细时使用短淡入，减少动态时即时出现。',
  states:['default','focus','open','loading','empty','error'],
}
const normal: [string,string] = ['default','默认']
const common: [string,string][] = [['zero','零值'],['long-label','长名称'],['loading','加载中'],['empty','无数据'],['invalid','数据无效'],['error','加载失败']]
export const METRIC_CHARTS: LibraryAddition[] = [
  {...base,id:'box-plot-chart',name:'箱线图',exportName:'DSBoxPlotChart',description:'比较多组观测的五数摘要，呈现中位、四分位区间与两端范围。',rule:'按最小值、下四分位、中位、上四分位、最大值提供有序的有限数。相同值可合并至单一位置。',
    exampleJsx:'<DSBoxPlotChart title="响应耗时" unit="ms" data={[{label:"搜索",min:18,q1:26,median:34,q3:47,max:68}]} />',
    variants:[normal,['negative','跨零范围'],...common]},
  {...base,id:'treemap-chart',name:'矩形树图',exportName:'DSTreemapChart',description:'通过矩形面积比较分组及分组内各项占总量的比例。',rule:'传入非负权重及可选分组。零权重保留数值明细，面积合计为零时显示原因。',
    exampleJsx:'<DSTreemapChart title="资料存储" unit="GB" data={[{group:"业务",label:"案例",value:48},{group:"系统",label:"归档",value:24}]} />',
    variants:[normal,['grouped','按组构成'],...common]},
  {...base,id:'bullet-chart',name:'子弹图',exportName:'DSBulletChart',description:'在同一量程中对比实际值、目标标记与可选分段。',rule:'分段界限须递增且位于量程内。采用同一量程比较各行并标明实际和目标。',
    exampleJsx:'<DSBulletChart title="交付量" unit="项" max={100} thresholds={[50,80]} data={[{label:"本月",value:76,target:90}]} />',
    variants:[normal,['exceeded','超过目标'],['negative','跨零范围'],...common]},
  {...base,id:'sparkline-chart',name:'迷你趋势图',exportName:'DSSparklineChart',description:'在指标旁给出最新读数、较上期变化方向及紧凑时间序列。',rule:'按照时间顺序提供观测。单个点只显示当前值；平稳序列不制造波动。',
    exampleJsx:'<DSSparklineChart title="每日归档" unit="份" data={[{label:"周一",value:12},{label:"周二",value:18}]} />',
    variants:[normal,['decreasing','下降'],['flat','持平'],['single','单个观测'],...common]},
]
