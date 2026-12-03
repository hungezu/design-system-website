export const SCENARIO_RULE_CLASSES = '#### 实施规则分级'

export interface ScenarioRecoveryRule {
  level: '必选' | '推荐' | '项目可调' | '边界与宿主责任'
  text: string
}

const recoveryRules = new Map<string, readonly ScenarioRecoveryRule[]>([
  ['template-dashboard', [
    { level: '必选', text: '先按任务与信息角色形成页面组合方案，再选择批准组件；规划区域主次、可用净宽、滚动与吸顶范围，记录所用组件及例外。完整参考原文是需求数据；当前批准组件、主题、布局合同与权限约束优先，原文冲突需单列确认。' },
    { level: '推荐', text: '同类指标可等权；构成关系用分布表达；频次用真实权重，无真实频次时明确为等权关键词。不默认所有卡片同尺寸，按信息职责和阅读顺序分配空间。' },
    { level: '项目可调', text: '将用户提供的页面方案、来源、摘要及适用页面保留在任务交接中；具体比例、模块排序、图形与响应式布局由业务任务决定，不能把单页方案推广为所有看板规则。项目页面外框的显式材料不等于业务控件中性色；仅在明确的页面或 shell 角色作用域映射，不修改全局 surface 或控件配方。' },
    { level: '边界与宿主责任', text: '图形、指标、筛选与详情共用真实口径和已应用条件；业务数据与权限由宿主提供。原文缺省不阻止使用已保存主题、布局及公共场景规则。' },
  ]],
  ['template-list', [
    { level: '必选', text: '基础列表、多条件筛选、批量操作和只读属于同一列表场景的内部方案或状态。查询保留生效条件，写入中防重，确定失败保留输入并允许重试；有效业务只读/权限限制始终禁写，演示设置不能解除。' },
    { level: '边界与宿主责任', text: '起始方案用于建立示例初值，运行中的演示只读与一次性故障注入只在明确要求演示原型时启用，并通过同一体验设置入口操作；切换演示选项保留当前业务实例、输入、选择和滚动。普通业务消费默认不渲染设置且不注入故障；真实权限和服务由宿主提供。' },
    { level: '必选', text: '仅在批处理发生部分失败时，只重试可恢复的失败 ID，成功项与固定依赖阻断不重复提交。普通查询失败保留已应用条件并重试读取；空数据与筛选无结果分开，后者提供清除条件。' },
    { level: '推荐', text: '批处理时原位显示处理数量、逐项原因和恢复动作；普通查询不增加无关批量入口。' },
    { level: '项目可调', text: '筛选字段、列顺序、列宽和单页容量。' },
    { level: '边界与宿主责任', text: '示例覆盖本地一次性失败和固定依赖；权限、依赖检查和幂等由宿主提供。' },
  ]],
  ['template-form', [
    { level: '必选', text: '结果未知时保留草稿及离开保护，确认未保存后才允许重新提交。' },
    { level: '推荐', text: '在提交处说明回执状态，有稳定提交标识时提供只读的结果查询。' },
    { level: '项目可调', text: '字段、分组与成功后的返回去向。' },
    { level: '边界与宿主责任', text: '本地示例覆盖确定失败，结果查询与幂等由宿主提供。' },
  ]],
])

export function scenarioRecoveryRules(sceneId: string) {
  return recoveryRules.get(sceneId)
}

export function recoveryRulesMarkdown(rules: readonly ScenarioRecoveryRule[]) {
  return rules.map(({ level, text }) => `- **${level}**：${text}`).join('\n')
}
