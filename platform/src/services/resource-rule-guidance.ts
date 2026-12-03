import {layoutPlanningMarkdown,capturedPlanningMarkdown} from './layout-planning-guidance'
import { patternAssets } from '../data/assets/patterns'
import { pageScenarios, taskContentMarkdown,resourcePrototypeTaskMarkdown } from '../data/task-content'
import type {PatternAsset,PageTemplateAsset} from '../types/design-system'
import { templateAssets } from '../data/assets/templates'
import { TABLE_LAYOUT_RULES } from '../data/patterns/table-layout'
import {scenarioContentMarkdown,SCENARIO_RULE_CLASSES} from './scenario-markdown'
import runtimeBuild from '../data/generated/runtime-build.json'

/** R numbers are prose citations, never persisted rule IDs or executable conditions. */
export const resourceRuleGuidance = [
  { citation: 'R01', source: 'manifest / package.json / 类型与快照身份', level: '必须', applies: '所有模式、模板和交付', excludes: '无可豁免的布局情形', fixed: '批准清单、API、Token、项目与版本身份', adjustable: '批准能力内的业务布局' },
  { citation: 'R02', source: 'TABLE_LAYOUT_CONTRACT / TABLE_LAYOUT_RULES', level: '条件', applies: '使用管理表格时', excludes: '无管理表格的任务', fixed: '同版表格合同、选择范围、分页与反馈对应', adjustable: '业务列内容、合法排序' },
  { citation: 'R03', source: 'pattern-search-filter', level: '条件', applies: '发生查询时', excludes: '没有查询任务', fixed: '生效条件恢复；无结果可清除；表格联动引用 R02', adjustable: '按任务选择高频字段' },
  { citation: 'R04', source: 'pattern-advanced-filter', level: '条件', applies: '使用高级筛选时', excludes: '普通编辑字段', fixed: '应用和取消边界', adjustable: '默认显示哪些字段属于建议，按频率调整' },
  { citation: 'R05', source: 'pattern-form-create-edit', level: '条件', applies: '有输入或写入时', excludes: '无输入的阅读任务', fixed: '校验、提交、未保存保护；失败保留引用 R09', adjustable: '按任务复杂度选择字段顺序、分组或独立页，不设字段数门槛' },
  { citation: 'R06', source: 'pattern-delete-confirmation', level: '条件成立后必须', applies: '执行危险删除时', excludes: '没有删除能力的任务', fixed: '对象或数量、影响、适用确认、防重、真实结果与安全退出；不可逆删除不省确认', adjustable: '业务影响说明的组织' },
  { citation: 'R07', source: 'pattern-drawer-edit', level: '条件', applies: '采用 Drawer 局部编辑时', excludes: '独立完整表单', fixed: '来源对象、取消和焦点；保护引用 R05，失败引用 R09', adjustable: '宽度、字段分组；复杂任务可改用表单' },
  { citation: 'R08', source: 'pattern-empty-state', level: '条件', applies: '确实没有内容时', excludes: '错误、未读、无权；对象失效引用 R11', fixed: '空内容原因准确，恢复动作真实', adjustable: '一项主要恢复动作，可保留次要返回' },
  { citation: 'R09', source: 'pattern-error', level: '必须', applies: '失败与恢复', excludes: '不能以布局变化豁免工作保护', fixed: '保留工作和真实结果边界；网络结果未知不推断未写入；不显示假成功', adjustable: '按领域提供具体恢复动作' },
  { citation: 'R10', source: 'pattern-loading', level: '条件', applies: '有真实等待时', excludes: '没有请求或等待', fixed: '防重复、状态可读、不虚构百分比', adjustable: '骨架或 Spinner 为建议，按请求区域选择' },
  { citation: 'R11', source: 'pattern-detail-page', level: '条件', applies: '存在对象详情时', excludes: '无独立详情任务；Drawer 来源归 R07', fixed: '对象身份清楚，失效时离开无效对象', adjustable: '区块顺序、按需 related 区域' },
  { citation: 'R12', source: 'pattern-permission-denied / 宿主授权合同', level: '必须', applies: '所有受限任务', excludes: '无布局豁免', fixed: '不泄露、不提权；拒绝、只读、未登录分别表达；不虚构申请发送能力', adjustable: '真实可用路径的说明位置' },
  { citation: 'R13', source: '实际组件键盘与可访问合同 / 模板 accessibility', level: '必须', applies: '所有组合', excludes: '无布局豁免', fixed: '标签、可见焦点、状态通知、正确语义及组件键盘合同', adjustable: '排列可调，不以自制 div 替代控件能力' },
] as const

export function sourceRuleText(source: string, templates: readonly PageTemplateAsset[] = templateAssets): readonly string[] {
  if (source.startsWith('TABLE_LAYOUT_')) return TABLE_LAYOUT_RULES
  if (source.startsWith('实际组件键盘')) return [...new Set(templates.flatMap(item => item.accessibility))]
  return patternAssets.find(item => item.id === source.split(' / ')[0])?.rules ?? []
}
const escapeCell = (value: string) => value.replace(/[\r\n]+/g, ' ').replaceAll('|', '&#124;')
export const GUIDANCE_TITLE = '## 规则等级、来源与适用说明'
export function resourceGuidanceMarkdown(version: string, templates: readonly PageTemplateAsset[] = templateAssets) {
  const rows = resourceRuleGuidance.map(rule => `| ${rule.citation} ${rule.level} | ${escapeCell(rule.applies)} | ${escapeCell(rule.excludes)} | ${escapeCell(rule.fixed)} | ${escapeCell(rule.adjustable)} | ${escapeCell(version)} / ${rule.source} |`).join('\n')
  const sources = resourceRuleGuidance.flatMap(rule => sourceRuleText(rule.source, templates).map(text => `- ${rule.citation}：${text}`)).join('\n')
  return `${GUIDANCE_TITLE}\n\n${layoutPlanningMarkdown()}\n必须项不可因布局调整而绕过；条件成立后执行对应合同；建议可按任务说明理由调整。R 编号仅为文案引用。本节是人可读说明，不会自动选择规则、生成页面或导入布局。精确的同版组件/API/冻结合同优先于泛化建议。\n\n| 等级 | 适用条件 | 不适用情形 | 不可调整部分 | 可调整部分 | 来源版本 |\n|---|---|---|---|---|---|\n${rows}\n\n### 同版规则原文引用\n\n下列原文读取对应唯一语义来源；R02 保留共享 TABLE_LAYOUT 合同，不另造重复合同。\n\n${sources}\n\n${taskContentMarkdown(version,templates)}${scenarioContentMarkdown(patternAssets,templates,version)}\n### 同一规范下的两种任务组合\n\n以下 A/B 是说明性方案，不是可导入 DESIGN.md，也不是新增预览能力。共同前提是同一项目/版本、匹配组件包、实际批准清单和主题。缺少控件时报告缺口并选择该版本已有合法路径。\n\n| 选择 | A：高频巡检与少字段修改 | B：复杂查询后完整编辑 |\n|---|---|---|\n| 已有起点 | template-list / basic / ready | template-list / advanced / ready → template-form / grouped / ready |\n| 模式选择 | search-filter + table-management；局部修改参考 drawer-edit 与 form-create-edit | advanced-filter + table-management → form-create-edit；核对对象时按需 detail-page |\n| 安排 | 高频条件就近展示；无批量任务不显示选择列；Drawer 标记来源对象 | 低频条件应用/取消清晰；独立表单按业务分组，保留查询与返回来源 |\n| 必须遵守 | R01/R09/R12/R13；表格、写入、Drawer 分别执行 R02/R05/R07 | 同样必须项；高级筛选、表格、写入分别执行 R04/R02/R05 |\n| 可调整 | 高频字段、列顺序、Drawer 宽度与分组 | 查询字段、表单顺序和分组、说明位置 |\n| 真实结果与保护 | 实际成功刷新来源行；失败保留输入，关闭保护并回原触发 | 实际成功按业务约定留页或返回；失败保留输入和来源，取消不提交 |\n\n批量、删除、详情仅在任务需要且合法时加入；空/等待/错误按实际状态。A 不增加列表 Drawer variant；B 是两个独立起点，不拼出 advanced × grouped 或 scenario 参数。两种方案均须遵守批准组件/API/Token 与授权、保护和键盘合同。\n`
}
/** Only captured prose is read for a released version. Missing old declarations stay missing. */
export function capturedResourceGuidance(value: unknown) {
  if (typeof value !== 'string') return ''
  const start = value.indexOf(GUIDANCE_TITLE)
  return start < 0 ? '' : value.slice(start).trimEnd()
}

/** Selected readable excerpt; frozen callers supply captured assets and prose only. */
export function selectedScenarioMarkdown(id:string,version:string,patterns:readonly PatternAsset[],templates:readonly PageTemplateAsset[],captured?:string,includeTask=false){
 const planningText=captured===undefined?layoutPlanningMarkdown():capturedPlanningMarkdown(captured)
 const template = templates.find(item => item.id === id)
 const scene = captured === undefined && template ? pageScenarios.find(item => item.template === id) : undefined
 const unifiedList = scene?.id === 'list'
 const ids = scene?.patterns ?? template?.patternIds ?? [id]
 const selected = patterns.filter(pattern => ids.includes(pattern.id))
 const documentTemplate = scene && template ? { ...template, name: scene.name, patternIds: selected.map(pattern => pattern.id) } : template
 const usage = unifiedList ? [
   '## 本次任务怎么用',
   '',
   '把本文件和业务需求一起交给 AI。先明确对象、筛选条件、表格列和允许的操作。基础流程为查询、查看结果、分页和按权限操作。',
   '只在需求明确提出时才启用高级筛选、多级表头或批量操作；普通查询列表不显示批量选择列和批量工具栏。下方对应小节供按条件取用。',
   '',
 ].join('\n') + '\n' : ''
 const sources=new Set(selected.map(p=>p.id));const refs=new Set(resourceRuleGuidance.filter(r=>r.level==='必须'||sources.has(r.source)||r.citation==='R02'&&selected.some(p=>p.components.includes('Table'))).map(r=>r.citation))
 const ruleText=captured===undefined?resourceRuleGuidance.filter(r=>refs.has(r.citation)).map(r=>`- ${r.citation} ${r.level}：${r.fixed}。适用：${r.applies}；不适用：${r.excludes}；可调整：${r.adjustable}。`).join('\n'):captured.split('\n').filter(line=>[...refs].some(ref=>line.startsWith(`| ${ref} `)||line.startsWith(`- ${ref}：`))).join('\n')
 const capturedHeading = SCENARIO_RULE_CLASSES + ' · ' + id
 const capturedRecovery = captured?.split('\n').findIndex(line=>line===capturedHeading) ?? -1
 const frozenRecovery = capturedRecovery < 0 ? '' : captured!.split('\n').slice(capturedRecovery).join('\n').split(/\n(?=#{1,6} )/,1)[0]
 const task=includeTask?(captured===undefined?resourcePrototypeTaskMarkdown:captured.includes('## 任务：查询后创建或编辑资源')?captured.slice(captured.indexOf('## 任务：查询后创建或编辑资源')).split('## 场景流程、实现责任与研究来源')[0]:'本版本未提供列表创建编辑任务附录；不使用当前任务参数补齐。'):''
 return `# ${documentTemplate?.name??selected[0]?.name??id} · 场景MD\n\n通用场景参考：不包含所选项目页面的 pageId / variant / state、映射校验值或完整主题/API。项目任务请通过项目场景的 AI 资料入口读取同版 selection 和布局，不必逐个下载全部场景。\n\n范围：${version}；运行时：${captured===undefined?runtimeBuild.buildId:captured.match(/^运行时：(.+)$/m)?.[1]??'本版原文未提供'}；来源：${captured===undefined?'当前资产':'本版本捕获资产摘录，不取当前草稿'}。只包含所选场景及模板必要关联；完整项目API及批准清单请按需读取匹配包的DESIGN.md、index.d.ts和snapshot.json。\n\n${planningText}\n${usage}## 适用规则\n\n${ruleText||'本版本未提供规则等级原文；不套用当前规则。'}\n\n${scenarioContentMarkdown(selected,documentTemplate?[documentTemplate]:[],version,captured===undefined)}\n${frozenRecovery ? frozenRecovery + '\n' : ''}${task}`
}
