import { APPEARANCE_DEMO_VARIANTS } from './appearance-demo-variants'
import { FIELD_DEMO_VARIANTS } from './field-demo-variants'
import { LIBRARY_ADDITIONS } from '../data/library-additions'
import { AI_COMPONENTS } from '../data/ai-components'
import { CHART_COMPONENTS } from '../data/chart-components'
import { DATA_COMPOSITION_VARIANTS } from './data-composition-variants'
import { NAVIGATION_REFERENCE_VARIANTS } from './navigation-reference-variants'
import { TASK_REFERENCE_VARIANTS } from './task-reference-variants'
export type ComponentDemoVariant = {
  id: string
  label: string
}

const variants = (...items: Array<[string, string]>): ComponentDemoVariant[] =>
  items.map(([id, label]) => ({ id, label }))

const defaultDisabled = variants(['default', '默认'], ['disabled', '禁用'])

const demoVariants: Record<string, ComponentDemoVariant[]> = {
  button: variants(['primary', '主要'], ['secondary', '次要'], ['tertiary', '文字'], ['danger', '危险']),
  'button-group': variants(['default', '主要操作'], ['mixed', '混合层级'], ['disabled', '禁用']),
  'close-button': defaultDisabled,
  'toggle-button': variants(['default', '未选中'], ['selected', '已选中'], ['disabled', '禁用']),
  'toggle-button-group': variants(['single', '单选'], ['multiple', '多选'], ['disabled', '禁用']),

  input: variants(['default', '默认'], ['filled', '已填写'], ['invalid', '错误'], ['disabled', '禁用'], ['readonly', '只读且可清空'], ['required', '必填'], ['max-length', '长度限制'], ['adornments', '前后缀'], ['password','密码显隐']),
  textarea: variants(['default', '默认'], ['filled', '已填写'], ['invalid', '错误'], ['disabled', '禁用'], ['readonly', '只读'], ['required', '必填'], ['max-length', '长度限制']),
  checkbox: variants(['default', '未选中'], ['checked', '已选中'], ['indeterminate', '部分选中'], ['with-icons','图标与标签'], ['disabled', '禁用'], ['invalid', '错误'], ['loading', '加载'], ['checked-disabled', '选中且禁用'], ['indeterminate-disabled', '部分选中且禁用']),
  'checkbox-group': variants(['default', '默认'], ['selected', '已选择'], ['with-icons','图标选项'], ['select-all','全选与半选'], ['invalid', '错误'], ['disabled', '禁用'], ['loading', '加载'], ['selected-disabled', '选中且禁用']),
  radio: variants(['default', '默认'], ['selected', '已选择'], ['with-icons','图标选项'], ['disabled', '禁用'], ['invalid', '错误'], ['loading', '加载'], ['selected-disabled', '选中且禁用']),
  switch: variants(['default', '关闭'], ['checked', '开启'], ['disabled', '禁用'], ['loading', '加载'], ['checked-disabled', '开启且禁用']),
  form: variants(['default', '默认'], ['error', '提交错误'], ['disabled', '禁用'], ['loading', '提交中']),
  field: variants(['default', '默认'], ['required', '必填'], ['error', '错误'], ['disabled', '禁用']),
  'input-group': variants(['url', '网址'], ['amount', '金额']),
  'input-otp': variants(['six', '六位'], ['four', '四位'], ['disabled', '禁用']),
  'number-field': variants(['default','默认'], ['disabled','禁用'], ['invalid','错误'], ['readonly','只读'], ['min','最小值'], ['max','最大值']),
  'search-field': variants(['default', '空值'], ['filled', '已输入'], ['disabled', '禁用'], ['invalid', '错误'], ['readonly', '只读']),
  'token-field': variants(['default', '默认'], ['multiline', '多行'], ['readonly', '只读'], ['disabled', '禁用']),

  select: variants(['default', '未选择'], ['selected', '已选择'], ['invalid', '错误'], ['disabled', '禁用'], ['readonly', '只读'], ['required', '必填且配置清空'], ['clearable', '可清空'], ['empty', '空选项'], ['disabled-option', '含禁用选项'], ['long-option', '长选项']),
  'combo-box': variants(['default', '默认'], ['selected', '已选择'], ['disabled', '禁用'], ['invalid', '错误'], ['readonly', '只读'], ['no-results', '无匹配']),
  autocomplete: variants(['default', '默认'], ['selected', '已选择'], ['disabled', '禁用'], ['invalid', '错误'], ['readonly', '只读'], ['no-results', '无匹配']),
  cascader: variants(['region', '地区'], ['department', '部门'], ['selected','已选择'], ['controlled','受控路径'], ['empty','无选项'], ['disabled','禁用'], ['readonly','只读'], ['long-label','长中文']),
  slider: variants(['default', '单值'], ['range', '范围'], ['disabled', '禁用']),

  pagination: variants(['default','首页'], ['middle','中间页'], ['end','末页'], ['disabled', '禁用']),
  icon: variants(['sm','小图标'], ['md','中图标'], ['lg','大图标']),
  table: variants(['default', '标准'], ['secondary', '轻量表格'], ['pagination', '表格与分页'], ['grouped-header', '多级表头'], ['grouped-fixed', '多级表头与固定列'], ['grouped-selection', '多级表头与选择'], ['grouped-empty', '多级表头空数据'], ['grouped-loading', '多级表头加载'], ['compact', '紧凑'], ['comfortable', '宽松'], ['selection', '可选择'], ['loading', '加载'], ['empty', '空数据'], ['no-results', '无搜索结果'], ['sorting', '受控排序'], ['paged-selection', '跨页选择']),
  tree: variants(['single', '单选'], ['multiple', '多选']),
  'list-box': variants(['single', '单选'], ['multiple', '多选']),
  'tag-group': variants(['default', '只读'], ['removable', '可移除']),
  'grid-list': variants(['default', '单选'], ['multiple', '多选'], ['actions', '行操作'], ['grid', '网格布局'], ['empty', '空数据'], ['disabled', '含禁用项']),

  tag: variants(['default', '默认'], ['removable', '可移除'], ['disabled', '禁用']),
  badge: variants(['info', '信息'], ['success', '成功'], ['warning', '警告'], ['error', '错误']),
  empty: variants(['default', '默认'], ['action', '带操作']),
  loading: variants(['sm', '小'], ['md', '中'], ['lg', '大']),
  progress: variants(['partial', '进行中'], ['indeterminate', '不确定进度'], ['complete', '已完成']),
  'progress-bar': variants(['partial', '进行中'], ['indeterminate', '不确定进度'], ['complete', '已完成']),
  'progress-circle': variants(['partial', '进行中'], ['complete', '已完成']),
  meter: variants(['normal', '正常'], ['warning', '偏高'], ['critical', '临界']),
  skeleton: variants(['text', '文本'], ['card', '卡片']),
  spinner: variants(['sm', '小'], ['md', '中'], ['lg', '大']),
  descriptions: variants(['basic', '基础'], ['detailed', '详细']),

  'date-picker': variants(['default','默认'], ['disabled','禁用'], ['selected','已填写'], ['readonly','只读'], ['invalid','错误'], ['bounded','范围限制'], ['unavailable','不可用日期'], ['date-time','日期与时间'], ['date-time-seconds','精确到秒'], ['zoned-date-time','保留时区']),
  'date-range-picker': variants(['default','默认'], ['disabled','禁用'], ['selected','已填写'], ['readonly','只读'], ['invalid','错误'], ['bounded','范围限制'], ['unavailable','不可用日期']),
  'date-field': variants(['default','默认'], ['disabled','禁用'], ['selected','已填写'], ['readonly','只读'], ['invalid','错误'], ['bounded','范围限制']),
  'time-picker': variants(['default','默认'], ['disabled','禁用'], ['selected','已填写'], ['readonly','只读'], ['invalid','错误'], ['bounded','范围限制'], ['hours','小时精度'], ['seconds','包含秒'], ['twelve-hour','12小时输入'], ['zoned','带时区']),
  'time-field': variants(['default','默认'], ['disabled','禁用'], ['selected','已填写'], ['readonly','只读'], ['invalid','错误'], ['bounded','范围限制']),
  calendar: variants(['default','默认'], ['disabled','禁用'], ['selected','已选择'], ['bounded','范围限制'], ['unavailable','不可用日期'], ['today','今日未选'], ['today-selected','今日已选']),
  'range-calendar': variants(['default','默认范围'], ['empty','未选择'], ['disabled','禁用'], ['selected','已选择'], ['bounded','范围限制'], ['unavailable','不可用日期'], ['today','今日未选'], ['today-selected','今日已选']),

  'color-area': variants(['blue', '蓝色'], ['green', '绿色'], ['red', '红色'], ['disabled', '禁用']),
  'color-field': variants(['blue', '蓝色'], ['green', '绿色'], ['red', '红色'], ['disabled', '禁用']),
  'color-picker': variants(['blue', '蓝色'], ['green', '绿色'], ['red', '红色'], ['disabled', '禁用']),
  'color-slider': variants(['blue', '蓝色'], ['green', '绿色'], ['red', '红色'], ['disabled', '禁用']),
  'color-swatch': variants(['blue', '蓝色'], ['green', '绿色'], ['red', '红色']),
  'color-swatch-picker': variants(['brand', '品牌色'], ['status', '状态色'], ['disabled', '禁用']),
  'color-wheel': variants(['default', '默认'], ['green', '绿色'], ['disabled', '禁用']),

  tabs: variants(['horizontal', '下划线'], ['filled', '填充式'], ['vertical', '纵向下划线'], ['vertical-filled', '纵向填充'], ['full-width', '等宽填充'], ['with-icons', '图标与数量'], ['overflow', '溢出滚动'], ['disabled-item', '含禁用项'], ['disabled', '全部禁用']),
  breadcrumb: variants(['short', '简短'], ['deep', '多层']),
  menu: variants(['default', '纵向导航'], ['horizontal', '横向导航'], ['horizontal-filled', '横向填充'], ['grouped', '分组导航'], ['inline', '内嵌子菜单'], ['accordion', '手风琴展开'], ['collapsed', '收起模式'], ['disabled-item', '含禁用项'], ['action', '操作列表']),
  dropdown: variants(['default', '默认'], ['disabled-item', '含禁用项']),
  steps: variants(['start', '开始'], ['middle', '进行中'], ['complete', '完成']),
  accordion: variants(['single', '单项展开'], ['multiple', '多项展开']),
  disclosure: defaultDisabled,
  'disclosure-group': variants(['single', '单项展开'], ['multiple', '多项展开'], ['disabled', '禁用']),
  link: variants(['internal', '站内'], ['external', '外部'], ['disabled', '禁用']),
  toolbar: variants(['format', '格式'], ['align', '对齐']),
  'navigation-tree': variants(['default', '默认'], ['deep', '深层导航'], ['current', '当前路由'], ['disabled', '含禁用项']),

  dialog: variants(['info', '信息'], ['form', '表单'], ['loading','加载保护'], ['long', '长内容滚动'], ['nested', '嵌套选择器'], ['protected', '关闭方式限制']),
  'alert-dialog': variants(['confirm', '确认'], ['danger', '危险']),
  drawer: variants(['info', '查看'], ['form', '编辑'], ['long', '长内容滚动'], ['nested', '嵌套选择器'], ['protected', '关闭方式限制'], ['loading', '加载保护']),
  modal: variants(['info', '信息'], ['confirm', '确认']),
  toast: variants(['info', '信息'], ['success', '成功'], ['error', '错误'], ['restart', '关闭后重开'], ['persistent', '持续显示']),
  message: variants(['info', '信息'], ['success', '成功'], ['warning', '警告'], ['error', '错误']),
  alert: variants(['info', '信息'], ['success', '成功'], ['warning', '警告'], ['error', '错误']),
  tooltip: variants(['top', '上方'], ['bottom', '下方'], ['left', '左侧'], ['right', '右侧'], ['top-start', '左上'], ['top-end', '右上'], ['bottom-start', '左下'], ['bottom-end', '右下']),
  popover: variants(['short', '简短'], ['detailed', '详细']),
  popconfirm: variants(['normal', '普通'], ['danger', '危险']),
  'preview-trigger': variants(['default', '默认'], ['interactive', '可交互内容'], ['slow', '延迟预览'], ['disabled', '禁用']),

  card: variants(['simple', '简洁'], ['detailed', '详细']),
  divider: variants(['horizontal', '横向'], ['vertical', '纵向']),
  separator: variants(['horizontal', '横向'], ['vertical', '纵向']),
  grid: variants(['two', '两列'], ['three', '三列']),
  space: variants(['compact', '紧凑'], ['loose', '宽松']),
  stack: variants(['vertical', '纵向'], ['horizontal', '横向']),
  'page-container': variants(['default', '标准'], ['compact', '紧凑']),
  'resizable-panel': variants(['narrow', '窄'], ['wide', '宽']),
  surface: variants(['default', '默认'], ['subtle', '弱背景']),
  group: variants(['default', '默认'], ['region', '区域'], ['disabled', '禁用'], ['error', '错误']),
  virtualizer: variants(['default', '默认列表'], ['large', '大数据列表'], ['variable', '动态行高'], ['empty', '空数据']),

  upload: variants(['single', '单文件'], ['multiple', '多文件'], ['error', '错误'], ['disabled', '禁用'], ['loading', '加载'], ['size-limit', '文件大小校验']),
  'drop-zone': variants(['default', '默认'], ['compact', '紧凑'], ['disabled', '禁用']),
  'image-preview': variants(['landscape', '横图'], ['square', '方图'], ['error', '加载失败']),
  avatar: variants(['sm', '小'], ['md', '中'], ['lg', '大'], ['image', '图片'], ['recovery', '失败后恢复']),
  'file-list': variants(['readonly', '只读'], ['removable', '可移除'], ['upload-tasks','上传任务与重试']),
  kbd: variants(['copy', '复制'], ['search', '搜索']),
  'scroll-shadow': variants(['compact', '紧凑'], ['tall', '较高']),
}

Object.assign(demoVariants, Object.fromEntries(LIBRARY_ADDITIONS.map(item => [item.id, item.variants.map(([id, label]) => ({id, label}))])))
Object.assign(demoVariants,Object.fromEntries(AI_COMPONENTS.map(item=>[item.id,item.variants.map(([id,label])=>({id,label}))])))
Object.assign(demoVariants,Object.fromEntries(CHART_COMPONENTS.map(item=>[item.id,item.variants.map(([id,label])=>({id,label}))])))
export function componentDemoVariants(componentId: string) {
  const items=[...(demoVariants[componentId] ?? variants(['default', '默认'])), ...(APPEARANCE_DEMO_VARIANTS[componentId] ?? []), ...(FIELD_DEMO_VARIANTS[componentId] ?? []), ...(isChoiceId(componentId) ? choiceVariants : []), ...(DATA_COMPOSITION_VARIANTS[componentId]??[]), ...(NAVIGATION_REFERENCE_VARIANTS[componentId]??[]), ...(TASK_REFERENCE_VARIANTS[componentId]??[])]
  return items.filter((item,index)=>componentDemoVariantAlias(componentId,item.id)===item.id&&items.findIndex(other=>other.id===item.id)===index)
}
/** Keep historical URLs callable without presenting the same task twice. */
export function componentDemoVariantAlias(componentId:string,variant:string|null):string|null {
  if(componentId==='chat-conversation'&&variant==='full-chat')return 'workflow'
  if(componentId==='range-calendar'&&variant==='selected')return 'default'
  return variant
}
import { choiceVariants, isChoiceId } from './choice-demo'
