import { relationsFor } from './resource-task-relations'

/** Site content organization; existing assets/variants remain the execution contract. */
export const TASK_GUIDANCE_HEADING = '### 任务场景与组合依据'
export const listScenarioPatternIds: readonly string[] = [
  'pattern-search-filter',
  'pattern-advanced-filter',
  'pattern-table-management',
  'pattern-bulk-actions',
]
export const pageScenarios = [
  { id: 'list', name: '列表', template: 'template-list', patterns: listScenarioPatternIds },
  { id: 'detail', name: '详情', template: 'template-detail', patterns: ['pattern-detail-page', 'pattern-delete-confirmation'] },
  { id: 'form', name: '表单', template: 'template-form', patterns: ['pattern-form-create-edit', 'pattern-drawer-edit'] },
  { id: 'tree', name: '树形主从管理', template: 'template-tree', patterns: ['pattern-search-filter', 'pattern-table-management', 'pattern-form-create-edit', 'pattern-detail-page'] },
  { id: 'dashboard', name: '数据看板', template: 'template-dashboard', patterns: [] },
  { id: 'ai-chat', name: 'AI 对话', template: 'template-ai-chat', patterns: [] },
  { id: 'kanban', name: '流程看板', template: 'template-kanban', patterns: [] },
  { id: 'calendar', name: '日历排期', template: 'template-calendar', patterns: [] },
] as const
export const primaryTaskContent = pageScenarios

const taskCompositionGuidance: Record<(typeof primaryTaskContent)[number]['id'], string> = {
  list: '查询与比较同一组记录；短编辑、批量与删除仅在任务需要且合法时取用，多级表头仍用既有 grouped-header 专门结构',
  detail: '理解单一对象；关联资源按需，对象失效不能当首次空',
  form: '完整创建/编辑；保留 create/edit/invalid/submit-error 与模板读取失败的语义区别',
  'ai-chat': '从空会话或历史会话发起问答，阅读流式回复并处理停止和原位重试；宿主负责会话、模型请求、取消与存储',
  tree: '受控分类选择→节点内查询分页→详情/编辑→保上下文与R2返回；本地mock完整映射与失败约定见该模板同源规则',
  dashboard: '按日期和分类核对同一批处理事件的指标、趋势和明细。',
  kanban:'按阶段观察与迁移任务，列内排序和跨列移动共用受控事务；键盘移动等价，失败恢复原列、顺序与焦点。',
  calendar:'按月周查看安排，用成熟时间布局引擎处理创建、改期和时长调整；DS表单提供键盘等价路径，失败恢复安排并保留输入。',
}

export function taskContentGroup(id: string) { return primaryTaskContent.find(item => item.template === id || (item.patterns as readonly string[]).includes(id)) }
export function scenarioParents(patternId: string, templates: readonly { id: string }[]) {
  const available = pageScenarios.filter(task => templates.some(item => item.id === task.template))
  const owners = available.filter(task => (task.patterns as readonly string[]).includes(patternId))
  if (owners.length) return owners
  const relations = relationsFor('pattern', patternId)
  return available.filter(task => relations.some(item => item.templateId === task.template))
}
export function taskContentMarkdown(version: string, templates?: readonly { id: string }[]) {
  const rows = primaryTaskContent.filter(item => !templates || templates.some(template => template.id === item.template)).map(item => {
    const interaction = item.patterns.join('、') || '场景模板内的操作与状态'
    return `| ${item.name} | ${item.template} | ${interaction} | ${taskCompositionGuidance[item.id]} |`
  })
  return `${TASK_GUIDANCE_HEADING}\n\n来源版本：${version}。按任务与约束选择页面结构，再按需查看交互和必要状态；每次只使用一个主示例。结构、交互和状态保留各自现有参数，参考不授予组件/API权限，也不生成新的运行组合。\n\n| 任务 | 页面结构来源 | 相关交互来源 | 适用与组合 |\n|---|---|---|---|\n${rows.join('\n')}\n\n状态复用：pattern-empty-state、pattern-loading、pattern-error、pattern-permission-denied，按原场景影响区域和实际恢复路径取用，不把行内、区域与页面失败混成同一个状态。规则引用同版R01–R13：身份/授权/结果/工作保护/键盘必须遵守，表格/筛选/写入等条件成立后执行对应合同，布局分组/密度/层级可按任务调整。以上为同版人可读编排，不是新资产schema、解析字段或自动装配引擎。\n${resourcePrototypeTaskMarkdown}`
}

export const resourcePrototypeTaskMarkdown = "## 任务：查询后创建或编辑资源\n\n这是一项独立原型验证任务；不是当前站内demo已支持的新增参数或真实后端。取用匹配项目/版本的组件包及其公开index.d.ts，业务控件只从批准包根导入。缺类型、控件或能力先报告，不猜API。\n\n资源运营人员按名称/类型查询资源，创建一条资源，编辑一条已有资源，然后回到原列表核对结果。字段：稳定ID、名称、类型、负责人、短说明。14条合成数据、每页5条；名称trim后包含匹配且英文大小写不敏感、类型精确匹配，点击查询才生效；换生效条件回第一页。名称、类型必填；名称≤60，负责人、短说明选填，分别≤30、≤120；这些是**本任务mock参数**，不是全站组件规则。创建ID及createdAt由mock宿主生成，均非用户字段；按创建时间降序、稳定ID兜底排序，非全局产品规则。类型沿现有演示字典，最终任务附录必须明确列出允许值/显示名及来源版本，不能让AI猜枚举。\n\n主路径采用列表→独立创建/编辑表单；少字段Drawer是可调整选项，须同版包确实批准且保留原关闭/来源合同。不强加批量、删除或多级表头；旧验证已覆盖的批量不作为本轮扩大范围的理由。\n\n## 闭环内容：触发／前置／状态／反馈／恢复\n\n| 步骤 | 触发与前置 | 状态与反馈 | 恢复及返回 |\n|---|---|---|---|\n| 查询 | 有查看权限，已读到本版批准组件；输入不立即改变生效条件 | 初读loading→正常/首次空；查询后正常/无结果；读取失败保留生效条件 | 无结果可清条件；读取错显式重试，不换公共或草稿。编辑来源捕获生效条件/页码/行ID/触发器 |\n| 创建进入 | 有创建权限，点击新增；不携带旧对象值 | 空字段初始、必填及长度错误就地关联 | 取消无写入；有修改离开沿既有guard。保原列表来源，不强制进入详情 |\n| 编辑进入 | 有编辑权限，以稳定ID重读目标 | loading/读取失败/对象失效/可编辑；标题显示对象身份，不能用列表缓存冒充重读成功 | 重试保来源；对象失效可回列表；无权和只读分开，不伪空表单 |\n| 提交 | 合法输入且非处理中；宿主负责校验和写入 | invalid不提交；pending防重复；确定失败保输入；成功只据真实宿主结果 | mock确定失败可重试；结果未知仅作明确可操作的mock边界：有真实mock核对操作才显示核对按钮，否则记录能力缺口，不编造按钮/API；不引入后端事务或幂等服务，不自动重放创建。不得把确认点击当成功 |\n| 成功返回 | 收到稳定对象ID与最终数据 | 编辑回原查询/页码并刷新行；若不再匹配则提示该对象已不在当前结果 | 创建若不匹配当前筛选，不偷偷清筛选：回原列表并提示创建成功但未在当前结果，提供显式清筛选查看；匹配则回第一页按约定排序。焦点依既有R2：来源稳定ID触发器→原位置下一/前一可用操作→稳定标题；不因来源行消失直接跳H1或反馈。成功用可访问消息宣布，不强夺焦点；页码超界仅收敛到最后有效页，不清查询条件 |\n| 权限变化 | 查看者只读，有查看无写权限；页面无权单独状态 | 隐藏或按原合同禁用写入口，解释原因；提交被拒保输入但不继续写 | 合法返回/联系管理员依产品现有入口；不能新造申请权限API。mock角色开关不是服务端授权验证 |\n\n\n**事实与任务参数分开：** 当前ResourceWorkflow站内示例初始4条、pageSize3、类型字典为“数据资源／业务应用／配置项”，没有createdAt。下面14条、每页5条和createdAt排序仅用于独立外部AI验证原型；不修改当前demo数据、Runtime preset或旧冻结。原型只在本地内存模拟，未接真实后端。此附录必须随网页可发现的同版任务MD提供，不能要求AI读内部设计文档。\n\n### 合成数据（有效JSON，所有数据均为虚构）\n\nid及createdAt由mock生成并只读，不是用户输入字段。以下为初始种子；新建继续分配未使用稳定ID及模拟创建时间。类型允许值仅为上述三种。\n\n```json\n[\n  {\"id\":\"res-001\",\"name\":\"政策数据库\",\"type\":\"数据资源\",\"owner\":\"内容运营\",\"description\":\"政策资料索引\",\"createdAt\":\"2026-10-14T09:00:00Z\"},\n  {\"id\":\"res-002\",\"name\":\"专家信息库\",\"type\":\"业务应用\",\"owner\":\"研究中心\",\"description\":\"专家信息维护\",\"createdAt\":\"2026-10-13T09:00:00Z\"},\n  {\"id\":\"res-003\",\"name\":\"专题配置\",\"type\":\"配置项\",\"owner\":\"内容运营\",\"description\":\"专题展示配置\",\"createdAt\":\"2026-10-12T09:00:00Z\"},\n  {\"id\":\"res-004\",\"name\":\"历史映射\",\"type\":\"配置项\",\"owner\":\"\",\"description\":\"保留历史关联\",\"createdAt\":\"2026-10-11T09:00:00Z\"},\n  {\"id\":\"res-005\",\"name\":\"产业报告索引\",\"type\":\"数据资源\",\"owner\":\"研究中心\",\"description\":\"报告检索入口\",\"createdAt\":\"2026-10-10T09:00:00Z\"},\n  {\"id\":\"res-006\",\"name\":\"资源审核台\",\"type\":\"业务应用\",\"owner\":\"内容运营\",\"description\":\"资源质量核对\",\"createdAt\":\"2026-10-09T09:00:00Z\"},\n  {\"id\":\"res-007\",\"name\":\"区域目录\",\"type\":\"数据资源\",\"owner\":\"数据管理\",\"description\":\"区域资料目录\",\"createdAt\":\"2026-10-08T09:00:00Z\"},\n  {\"id\":\"res-008\",\"name\":\"展示字段配置\",\"type\":\"配置项\",\"owner\":\"数据管理\",\"description\":\"列表展示字段\",\"createdAt\":\"2026-10-07T09:00:00Z\"},\n  {\"id\":\"res-009\",\"name\":\"研究工作台\",\"type\":\"业务应用\",\"owner\":\"研究中心\",\"description\":\"研究资料整理\",\"createdAt\":\"2026-10-06T09:00:00Z\"},\n  {\"id\":\"res-010\",\"name\":\"公开资料库\",\"type\":\"数据资源\",\"owner\":\"\",\"description\":\"\",\"createdAt\":\"2026-10-05T09:00:00Z\"},\n  {\"id\":\"res-011\",\"name\":\"目录排序配置\",\"type\":\"配置项\",\"owner\":\"内容运营\",\"description\":\"目录显示顺序\",\"createdAt\":\"2026-10-04T09:00:00Z\"},\n  {\"id\":\"res-012\",\"name\":\"资料维护台\",\"type\":\"业务应用\",\"owner\":\"数据管理\",\"description\":\"资料维护入口\",\"createdAt\":\"2026-10-03T09:00:00Z\"},\n  {\"id\":\"res-013\",\"name\":\"行业指标集\",\"type\":\"数据资源\",\"owner\":\"研究中心\",\"description\":\"行业指标样本\",\"createdAt\":\"2026-10-02T09:00:00Z\"},\n  {\"id\":\"res-014\",\"name\":\"阅读权限配置\",\"type\":\"配置项\",\"owner\":\"数据管理\",\"description\":\"仅为模拟配置记录，不执行真实授权\",\"createdAt\":\"2026-10-01T09:00:00Z\"}\n]\n```\n\n### 最小mock宿主职责（非组件包导出、非后端协议）\n\n下列名称只描述原型应自行实现的本地职责，不是现成API或必须同名的函数。组件仅接公开受控值和回调，不自行读写业务数据。\n\n| 职责 | 输入 | 明确输出与处理 |\n|---|---|---|\n| 查询 | 待提交关键词、类型（空代表全部）、1起页码、pageSize5 | 点击查询才更新生效条件；名称trim后包含匹配/英文大小写不敏感，类型精确匹配；按createdAt降序、相同时id升序，返回该页records、total及实际有效page。零结果page保持1；超界收敛最后有效页，不清条件。失败不替换为假空集 |\n| 按ID读取 | 稳定id | 返回该记录副本；不存在为“对象失效”，不把空对象当编辑初值；失败保来源上下文 |\n| 创建 | name/type/owner/description四个可写字段，不接收用户id/createdAt | 校验后生成唯一id及createdAt，写内存一次，返回最终完整记录；名称trim必填≤60、类型必填且来自字典、owner选填≤30、description选填≤120，空选填用空字符串。相同名称本任务允许，不推断重复名禁令 |\n| 更新 | 稳定id及完整四个可写字段 | 先确认对象存在与可编辑，再按创建相同字段规则校验；成功返回最终记录，保留原id/createdAt，不把编辑时间当创建时间；失败保用户输入 |\n\n**错误与模拟状态：** 字段错误返回具体字段及可修正原因，不写内存；只读/无权明确区分，本地权限条件不能证明服务端授权；读取失败不改种子；“确定写失败”必须在写入前失败。提交中由原型锁定重复操作。若需演示结果未知，原型须真实实现“已写内存但响应未确认”及本地操作凭据的核对：通过该凭据查询已完成结果后才能显示“核对结果”；这只是本地模拟记录，不是新后端幂等服务或包能力。没有此实现就不启用未知结果按钮/预设，仅登记未覆盖边界，不自动重放创建。\n\n**重置与状态恢复：** 刷新或显式“重置模拟数据”恢复以上14条种子并清模拟操作记录；显式重置有dirty时沿现有保护。原型不读写5310设计数据库，不把内存成功称跨会话保存。为对象失效演示提供清楚标识的mock条件，仅在原型内移除目标；不影响真实项目。查询/创建/编辑成功后的筛选/页码/消息及R2焦点策略沿上文已审合同。\n\n**可复核任务例：** 关键词“政策”创建“政策补充资料”应匹配并回第一页；同筛选创建“公开样本”应保原条件并说明新对象未在结果；编辑“政策数据库”为“历史资料”应退出当前筛选结果；从第二页编辑res-006应保原页，若结果减少则收敛合法页。类型/名称错误、取消dirty、确定写失败重试与只读/无权分别检查，不以这些本地情况证明真实网络与权限已验。\r\n"
