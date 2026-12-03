export type TemplateLayout = 'basic' | 'advanced' | 'bulk' | 'grouped-header' | 'related' | 'grouped' | 'wide-reading'|'narrow-input'|'conversation-document'|'filter-results-reader'|'document-reader'|'centered'|'conversation'|'table'|'cards'
export type TemplateState = 'ready' | 'empty' | 'no-results' | 'loading' | 'error' | 'readonly' | 'permission' | 'invalid'
export interface TemplateSelection { layout: TemplateLayout; state: TemplateState; longContent: boolean }
const labels: Record<TemplateState, string> = { ready: '正常', empty: '空数据', 'no-results': '无结果', loading: '加载中', error: '读取失败', readonly: '只读', permission: '权限不足', invalid: '校验错误' }
export const templateChoices = [
  {id:'template-kanban',title:'流程看板',structures:[{value:'columns',label:'阶段列'}],layouts:[{value:'basic',label:'阶段列'}],states:['ready','empty','error','readonly','permission']},
  {id:'template-calendar',title:'日历排期',structures:[{value:'calendar',label:'排期工作区'}],layouts:[{value:'basic',label:'月周排期'}],states:['ready','loading','empty','error','readonly','permission']},
  { id: 'template-ai-chat', title: 'AI 对话', structures:[{value:'workspace',label:'独立工作区'},{value:'inline',label:'业务伴随助手'}], layouts: [{ value: 'basic', label: '会话分栏' },{value:'conversation-document',label:'会话与文档'},{value:'centered',label:'中央提问'},{value:'conversation',label:'中央回答'}], states: ['ready', 'error'] },
  { id: 'template-dashboard', title: '数据看板', structures:[{value:'dashboard',label:'均衡概览'},{value:'trend-first',label:'趋势优先'},{value:'compact',label:'紧凑监控'}], layouts: [{ value: 'basic', label: '趋势与明细' }], states: ['ready', 'empty', 'error'] },
  { id:'template-tree',title:'树形主从管理',structures:[{value:'tree',label:'树与内容'}],layouts:[{value:'basic',label:'树形分栏'}],states:['ready','loading','error','readonly','permission'] },
  { id: 'template-list', title: '查询列表模板', structures:[{value:'top',label:'顶部筛选'},{value:'left',label:'左侧筛选'}], layouts: [{ value: 'basic', label: '基础列表' },{value:'filter-results-reader',label:'筛选与阅读'}, { value: 'advanced', label: '多条件查询' }, { value: 'bulk', label: '批量管理' }, { value: 'grouped-header', label: '多级表头' }], states: ['ready', 'empty', 'no-results', 'loading', 'error', 'readonly', 'permission'] },
  { id: 'template-detail', title: '详情页模板', structures:[{value:'single',label:'单栏'},{value:'split',label:'主辅双栏'}], layouts: [{ value: 'basic', label: '信息概览' },{value:'wide-reading',label:'宽阅读'},{value:'document-reader',label:'文档阅读'}, { value: 'related', label: '关联信息' }], states: ['ready', 'empty', 'loading', 'error', 'readonly', 'permission'] },
  { id: 'template-form', title: '表单页模板', structures:[{value:'grouped',label:'普通分组'},{value:'steps',label:'分步填写'}], layouts: [{ value: 'basic', label: '单页表单' },{value:'narrow-input',label:'需求填写'}, { value: 'grouped', label: '分组表单' }], states: ['ready', 'loading', 'error', 'readonly', 'permission', 'invalid'] },
] as const
export function templateStateLabel(state: TemplateState, templateId?: string) {
  if(state==='error'&&['template-calendar','template-kanban'].includes(templateId??''))return '下一次保存失败演练'
  if (templateId === 'template-ai-chat') {
    if (state === 'ready') return '空白会话'
    if (state === 'error') return '回复失败待重试'
  }
  return labels[state]
}
export const templateChoice = (id: string) => templateChoices.find(item => item.id === id)
export const supportsLongTemplateContent = (id: string) => !['template-tree','template-dashboard','template-kanban','template-calendar'].includes(id)

/** The UI has two axes; the persisted protocol remains the original finite variant. */
export function parseTemplateVariant(id: string, requested: string | null): TemplateSelection | null {
  const choice = templateChoice(id)
  if (!choice) return null
  if (requested === null || requested === 'basic') return { layout: 'basic', state: 'ready', longContent: false }
  if (requested === 'long') return supportsLongTemplateContent(id) ? { layout: 'basic', state: 'ready', longContent: true } : null
  const layout = choice.layouts.find(item => item.value !== 'basic' && item.value === requested)
  if (layout) return { layout: layout.value, state: 'ready', longContent: false }
  const state = choice.states.find(item => item !== 'ready' && item === requested)
  return state ? { layout: 'basic', state, longContent: false } : null
}

export function serializeTemplateSelection(id: string, selection: TemplateSelection): string | null {
  const choice = templateChoice(id)
  if (!choice || !choice.layouts.some(item => item.value === selection.layout) || !choice.states.some(item => item === selection.state)) return null
  if (selection.layout !== 'basic') return selection.state === 'ready' && !selection.longContent ? selection.layout : null
  if (selection.longContent) return selection.state === 'ready' && supportsLongTemplateContent(id) ? 'long' : null
  return selection.state === 'ready' ? 'basic' : selection.state
}

export function layoutUnavailableReason(layout: TemplateLayout, selection: TemplateSelection, frozenComposition = true): string {
  if (layout === 'grouped-header' && !frozenComposition) return '此冻结版本未提供多级表头所需的表格组合能力。'
  if (layout !== 'basic' && (selection.state !== 'ready' || selection.longContent)) return '先明确恢复基础布局·正常态，再选择此布局。'
  return ''
}

export function stateUnavailableReason(state: TemplateState, selection: TemplateSelection): string {
  if (state !== 'ready' && selection.layout !== 'basic') return '此布局仅支持正常态；请先主动恢复基础布局。'
  if (state !== 'ready' && selection.longContent) return '长内容只用于基础布局·正常态；请先取消长内容样例。'
  return ''
}

export type SceneStructure=(typeof templateChoices)[number]['structures'][number]['value']
export function resolveSceneStructure(scene:string,structure?:string){const options=templateChoice(scene)?.structures;return structure===undefined?options?.[0]:options?.find(option=>option.value===structure)}
