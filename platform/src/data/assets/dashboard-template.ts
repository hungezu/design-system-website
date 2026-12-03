import type { PageTemplateAsset } from '../../types/design-system'
import { dashboardRecords } from '../../examples/dashboard-data'

export const dashboardTemplate: PageTemplateAsset = {
  id: 'template-dashboard',
  name: '数据看板',
  type: 'template',
  platforms: ['web'],
  status: 'review',
  schemaVersion: 'page-template/1',
  templateVersion: '1.1.0',
  intent: '按日期和分类核对资源处理趋势及对应事件。',
  description: '查看处理量、成功数和失败数，同时核对日趋势与分类成功/失败数，并进入同一筛选范围的处理明细。',
  semantic: '使用合成资源处理事件演示总览、趋势与明细的联动。',
  patternIds: [],
  requiredComponents: ['date-range-picker', 'select', 'line-chart', 'table', 'button', 'loading', 'alert', 'empty', 'checkbox'],
  slots: [
    { id: 'filters', label: '筛选与已应用条件', required: true, accepts: ['date-range-picker', 'select'] },
    { id: 'trend', label: '日趋势', required: true, accepts: ['line-chart'] },
    { id:'categories',label:'分类处理结果',required:true,accepts:['bar-chart','table'] },
    { id: 'details', label: '处理明细', required: true, accepts: ['table'] },
  ],
  dataContract: [{ id: 'events', type: 'ProcessingEvent[]', required: true, description: '一条记录代表一个处理事件，以唯一事件编号去重识别。' }],
  actions: [
    { id: 'apply', label: '应用筛选', intent: 'primary', handler: '读取同一筛选范围' },
    { id: 'detail', label: '查看明细', intent: 'navigation', handler: '按所选日期或分类缩小同一结果集' },
  ],
  necessaryStates: ['加载中', '有结果', '无数据', '读取失败后重试'],
  responsiveRules: ['桌面筛选控件按可用宽度换行。'],
  accessibility: ['使用 DS 明细范围选择与按钮支持键盘操作。', '进入明细聚焦标题，返回总览聚焦原查看明细按钮。'],
  rules: [
    '数据为本地合成事件，日期范围 2026-11-01 至 2026-11-07，首尾均包含；分类为资料、业务应用、配置。',
    '单位为条。处理量等于事件数，成功数与失败数互斥且相加等于处理量。趋势按日聚合，范围内无事件的演示日期显示零。系列开关、图例、Tooltip 和读数表统一使用成功数和失败数。鼠标悬停或聚焦绘图区后按方向键可逐日读数，也可展开图表数据核对。',
    '日期和分类先编辑后应用，清空恢复完整演示范围。指标、日趋势、分类结果与明细共用同一已应用结果。分类按相同事件集统计成功数/失败数，合计与处理量对账。通过明细范围选择当前全部结果、按日期或按分类，再点击查看明细。返回保留条件并将焦点恢复到查看明细按钮。',
    '读取期间隐藏旧结果。重试使用已应用条件，丢弃过期响应。资料分类约 900ms，其余约 250ms，可快速应用两次核对响应顺序。演示设置可使下一次有效查询失败。',
    '主动重试期间保留禁用的重试按钮。成功后聚焦处理结果标题，再次失败回到可操作重试按钮。普通应用筛选完成不主动移动焦点。',
    '演示使用现有 DS 折线图；获同版批准的柱状图以横向分组显示分类成功/失败数，缺少该导出时使用已批准表格呈现同口径数据，不自动增加组件批准。图表由 Recharts 3.10.1 绘制。明细路径由独立 DS 控件提供。项目交付以同版批准组件能力为准。',
    '合成事件清单（category 对应 documents / applications / configuration，outcome 对应 success / failed）：\n\n```json\n' + JSON.stringify(dashboardRecords, null, 2) + '\n```',
  ],
  tokens: [], variants: [], states: [], projectOverrides: [], tags: ['数据', '看板'],
  example: '站内场景 template-dashboard',
}

export function supportsDashboard(ids: readonly string[]) {
  return dashboardTemplate.requiredComponents.every(id => ids.includes(id))
}
