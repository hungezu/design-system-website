/** Recharts 3.10.1 + adapted shadcn/ui examples; public additions, not old project admission. */
export const CHART_COMPONENTS = [
  {id:'line-chart',name:'折线图 Line Chart',exportName:'DSLineChart',variants:[['default','趋势'],['business-data','业务数据'],['loading','加载'],['empty','空数据'],['error','错误'],['zero','全零'],['missing','缺失记录'],['long-label','长类别名'],['two-themes','双主题']]},
  {id:'bar-chart',name:'柱状图 Bar Chart',exportName:'DSBarChart',variants:[['default','纵向'],['business-data','业务数据'],['horizontal','横向'],['stacked','堆叠'],['loading','加载'],['empty','空数据'],['error','错误'],['zero','全零'],['missing','缺失记录'],['long-label','长类别名'],['two-themes','双主题']]},
  {id:'area-chart',name:'面积图 Area Chart',exportName:'DSAreaChart',variants:[['default','面积'],['stacked','堆叠'],['loading','加载'],['empty','空数据'],['error','错误'],['zero','全零'],['missing','缺失记录'],['long-label','长类别名'],['two-themes','双主题']]},
  {id:'pie-chart',name:'饼与环形图 Pie Chart',exportName:'DSPieChart',variants:[['default','饼图'],['donut','环形'],['loading','加载'],['empty','空数据'],['error','错误'],['zero','全零'],['missing','缺失记录'],['long-label','长类别名'],['two-themes','双主题']]},
  {id:'radar-chart',name:'雷达图 Radar Chart',exportName:'DSRadarChart',variants:[['default','同尺度评分'],['loading','加载'],['empty','空数据'],['error','错误'],['zero','全零'],['missing','缺失记录'],['long-label','长类别名'],['two-themes','双主题']]},
] as const
export const CHART_COMPONENT_IDS: readonly string[] = CHART_COMPONENTS.map(c=>c.id)
