import { ANALYTICAL_CHARTS } from './analytical-chart-additions'
import { METRIC_CHARTS } from './metric-chart-additions'
import { VISUAL_UPGRADE_ADDITIONS, visualUpgradeReferences } from './visual-upgrade-additions'
/** Public opt-in components identified by docs/COMPONENT-LIBRARY-BENCHMARK-2026-09-22.md. */
export interface LibraryAddition {
  id: string
  name: string
  exportName: string
  sourcePath: string
  category: 'form' | 'data' | 'navigation' | 'feedback' | 'layout' | 'media'
  group: string
  description: string
  states: string[]
  /** Semantic tokens read by the component or its composed controls. */
  tokens: string[]
  exampleJsx: string
  rule: string
  motion: string
  variants: [string, string][]
}

const sourceRoot = 'src/design-system/primitives/LibraryAdditions/'
const defaultVariant: [string, string] = ['default', '默认']
export const BENCHMARK_ADDITIONS: LibraryAddition[] = [
  {
    id: 'tree-select', name: '树选择', exportName: 'DSTreeSelect', sourcePath: sourceRoot + 'TreeSelect.tsx',
    category: 'form', group: '选择器', description: '在树形层级中选择一个节点。',
    tokens: ['surface-primary', 'text-primary', 'border-default', 'radius-control', 'brand-primary', 'motion-duration-fast'],
    exampleJsx: "<DSTreeSelect label=\"资源分类\" items={[{id:'team',label:'研发部',children:[{id:'design',label:'设计组'}]}]} />",
    rule: '提供具体字段标签。单选关闭后保留选中节点，多选保留各节点的选中状态。', motion: '焦点与展开以边框指示，减少动态时立即切换。',
    states: ['default', 'hover', 'focus', 'open', 'selected', 'readonly', 'disabled', 'error', 'empty'], variants: [defaultVariant, ['selected', '已选择'], ['multiple', '多选'], ['disabled', '禁用'], ['invalid', '校验错误'], ['empty', '空列表']],
  },
  {
    id: 'transfer', name: '穿梭框', exportName: 'DSTransfer', sourcePath: sourceRoot + 'Transfer.tsx',
    category: 'form', group: '集合与列表', description: '在待选与已选列表间移动项目。',
    tokens: ['surface-primary', 'surface-secondary', 'text-primary', 'border-default', 'radius-container', 'spacing-16', 'motion-duration-fast'],
    exampleJsx: "<DSTransfer label=\"项目成员\" items={[{id:'lin',label:'林夏'},{id:'yu',label:'沈宇'}]} defaultTargetKeys={['lin']} />",
    rule: '分别命名待选和已选区域，移动操作只处理已选中的可用项。', motion: '选中和移动结果用文本与选择状态表达，减少动态时取消行背景过渡。',
    states: ['default', 'hover', 'focus', 'selected', 'disabled', 'empty'], variants: [defaultVariant, ['disabled', '禁用'], ['empty', '空列表']],
  },
  {
    id: 'notification', name: '通知', exportName: 'DSNotification', sourcePath: sourceRoot + 'Notification.tsx',
    category: 'feedback', group: '浮层与反馈', description: '显示带标题和正文的通知，支持用户处理后关闭。',
    tokens: ['surface-primary', 'text-primary', 'border-default', 'radius-container', 'spacing-16'],
    exampleJsx: "<DSNotification title=\"资料可用\" tone=\"success\" duration={0}>请核对版本后取用。</DSNotification>",
    rule: '持久通知应提供关闭入口。让错误和成功信息可以通过文字区分。', motion: '常规通知淡入，减少动态时直接出现。',
    states: ['default', 'open', 'success', 'warning', 'error'], variants: [defaultVariant, ['success', '成功'], ['warning', '警告'], ['error', '错误'], ['persistent', '持续通知']],
  },
  {
    id: 'timeline', name: '时间线', exportName: 'DSTimeline', sourcePath: sourceRoot + 'DataDisplay.tsx',
    category: 'data', group: '数据展示', description: '按顺序展示记录及其时间。',
    tokens: ['text-primary', 'text-secondary', 'border-default', 'brand-primary', 'spacing-16'],
    exampleJsx: "<DSTimeline label=\"审核记录\" items={[{id:'approved',title:'审核完成',date:'11 月 25 日',dateTime:'2026-11-25'}]} />",
    rule: '以列表顺序表达时间关系，提供可读日期。标记当前记录时保留文字说明。', motion: '记录按顺序静态呈现。',
    states: ['default', 'current', 'empty'], variants: [defaultVariant, ['empty', '暂无记录']],
  },
  {
    id: 'statistic', name: '统计数值', exportName: 'DSStatistic', sourcePath: sourceRoot + 'DataDisplay.tsx',
    category: 'data', group: '数据展示', description: '结合标题、单位和数值展示单个指标。',
    tokens: ['text-primary', 'text-secondary', 'spacing-4'],
    exampleJsx: "<DSStatistic label=\"本月完成\" value={1280} unit=\"条\" format={{useGrouping:true}} />",
    rule: '指标值与单位共同说明统计口径，加载、零值与暂无数据分别呈现。', motion: '数值直接更新。',
    states: ['default', 'loading', 'empty'], variants: [defaultVariant, ['formatted', '格式化'], ['loading', '加载中'], ['empty', '暂无数据']],
  },
  {
    id: 'avatar-group', name: '头像组', exportName: 'DSAvatarGroup', sourcePath: sourceRoot + 'DataDisplay.tsx',
    category: 'media', group: '文件与媒体', description: '以头像展示成员，超出数量上限时显示剩余人数。',
    tokens: ['spacing-4'],
    exampleJsx: "<DSAvatarGroup label=\"参与人员\" members={[{id:'lin',name:'林夏'},{id:'yu',name:'沈宇'}]} max={1} />",
    rule: '为每位成员提供姓名，达到展示上限后使用人数按钮展开剩余名单。', motion: '展开后的成员使用普通列表。',
    states: ['default', 'open', 'empty'], variants: [defaultVariant, ['overflow', '数量溢出'], ['empty', '暂无成员']],
  },
  {
    id: 'typography', name: '排版文本', exportName: 'DSTypography', sourcePath: sourceRoot + 'DataDisplay.tsx',
    category: 'data', group: '排版与工具', description: '用语义标题或段落呈现文本。',
    tokens: ['text-primary', 'text-secondary', 'spacing-8'],
    exampleJsx: "<DSTypography as=\"h2\">项目摘要</DSTypography>",
    rule: '根据文档结构选择标题等级或段落。启用复制时给出成功或失败反馈。', motion: '文本静态呈现，复制结果通过状态文字反馈。',
    states: ['default', 'success', 'error'], variants: [defaultVariant, ['copy', '复制文本']],
  },
  {
    id: 'qr-code', name: '二维码', exportName: 'DSQRCode', sourcePath: sourceRoot + 'DataDisplay.tsx',
    category: 'media', group: '文件与媒体', description: '将内容编码成可扫描的二维码。',
    tokens: ['qr-foreground', 'qr-background'],
    exampleJsx: "<DSQRCode label=\"项目资料编号\" value=\"PROJECT-2026-11\" size={144} />",
    rule: '提供说明编码用途的可访问名称。保留静区和前景背景对比，使用实际文本作为编码输入。', motion: '编码图形静态呈现，默认黑白。',
    states: ['default', 'empty', 'error'], variants: [defaultVariant, ['text', '文本内容'], ['empty', '无内容'], ['error', '超过编码容量']],
  },
  {
    id: 'watermark', name: '水印', exportName: 'DSWatermark', sourcePath: sourceRoot + 'DataDisplay.tsx',
    category: 'layout', group: '排版与工具', description: '在指定的内容区域叠加标识文字。',
    tokens: ['watermark-text', 'text-secondary'],
    exampleJsx: "<DSWatermark text=\"内部资料\"><p>设计评审记录</p></DSWatermark>",
    rule: '装饰标识置于正文之上，保留正文可读性及指针、选择和键盘操作。', motion: '水印保持静止。',
    states: ['default'], variants: [defaultVariant, ['custom', '自定义标识']],
  },
  {
    id: 'image', name: '图片', exportName: 'DSImage', sourcePath: sourceRoot + 'DataDisplay.tsx',
    category: 'media', group: '文件与媒体', description: '显示带替代文本的图片并处理加载失败。',
    tokens: ['surface-secondary', 'text-secondary', 'spacing-8'],
    exampleJsx: "<DSImage alt=\"示例方块\" src=\"data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2032%2032%27%3E%3Crect%20x=%274%27%20y=%274%27%20width=%2724%27%20height=%2724%27%20rx=%274%27/%3E%3C/svg%3E\" width={96} height={96} />",
    rule: '用 alt 传达有意义的图像内容。装饰图使用空 alt，预留尺寸减少布局跳动。', motion: '加载失败显示替代内容，更换地址后可重新加载。',
    states: ['default', 'error'], variants: [defaultVariant, ['error', '加载失败']],
  },
  {
    id: 'affix', name: '固钉', exportName: 'DSAffix', sourcePath: sourceRoot + 'DocumentTools.tsx',
    category: 'layout', group: '布局', description: '在滚动容器内保持内容的可见位置。',
    tokens: [],
    exampleJsx: "<DSAffix edge=\"top\" offset={8}><strong>当前章节</strong></DSAffix>",
    rule: '固定元素应位于预期的滚动容器内，为其所在边设置足够空间。', motion: '使用 CSS sticky 随滚动定位。',
    states: ['default'], variants: [defaultVariant, ['container', '容器内固定']],
  },
  {
    id: 'anchor', name: '锚点导航', exportName: 'DSAnchor', sourcePath: sourceRoot + 'DocumentTools.tsx',
    category: 'navigation', group: '导航', description: '通过文档内的链接定位章节。',
    tokens: ['text-secondary', 'brand-primary', 'brand-hover', 'spacing-8', 'motion-duration-fast'],
    exampleJsx: "<><DSAnchor label=\"目录\" items={[{id:'overview',label:'概述'}]} /><section id=\"overview\"><h2>概述</h2></section></>",
    rule: '链接指向真实章节 ID，当前章节同时提供视觉和可访问标记。', motion: '减少动态时直接定位章节。',
    states: ['default', 'current'], variants: [defaultVariant, ['current', '当前章节']],
  },
  {
    id: 'back-top', name: '回到顶部', exportName: 'DSBackTop', sourcePath: sourceRoot + 'DocumentTools.tsx',
    category: 'navigation', group: '导航', description: '从长内容末端返回滚动容器的顶部。',
    tokens: ['brand-primary'],
    exampleJsx: "<DSBackTop threshold={160} label=\"返回顶部\" />",
    rule: '提供清晰的返回顶部操作，按实际滚动容器和阈值显示。', motion: '减少动态时立即返回顶部。',
    states: ['default'], variants: [defaultVariant, ['container', '容器滚动']],
  },
  {
    id: 'range-input', name: '范围输入框', exportName: 'DSRangeInput', sourcePath: sourceRoot + 'DocumentTools.tsx',
    category: 'form', group: '表单', description: '由起始和结束输入框录入一个范围。',
    tokens: ['text-primary', 'spacing-8', 'spacing-12'],
    exampleJsx: "<DSRangeInput label=\"处理量范围\" defaultValue={[10,40]} min={0} />",
    rule: '分别命名起始值与结束值。当起始值超过结束值时，将错误与字段关联。', motion: '输入及错误反馈即时更新。',
    states: ['default', 'focus', 'disabled', 'readonly', 'error'], variants: [defaultVariant, ['disabled', '禁用'], ['readonly', '只读'], ['invalid', '范围无效']],
  },
  {
    id: 'comment', name: '评论', exportName: 'DSComment', sourcePath: sourceRoot + 'OptionalPatterns.tsx',
    category: 'data', group: '数据展示', description: '呈现评论作者、正文和回复。',
    tokens: ['text-primary', 'text-secondary', 'border-default', 'spacing-12'],
    exampleJsx: "<DSComment author=\"林夏\" date=\"11 月 25 日\">已核对设计参数。</DSComment>",
    rule: '保留作者与正文。嵌套回复应与对应的父评论相邻。', motion: '评论内容静态呈现。',
    states: ['default'], variants: [defaultVariant, ['reply', '带回复']],
  },
  {
    id: 'rate', name: '评分', exportName: 'DSRate', sourcePath: sourceRoot + 'OptionalPatterns.tsx',
    category: 'form', group: '选择器', description: '按等级选择或只读展示评分。',
    tokens: ['brand-primary', 'text-secondary', 'radius-control', 'control-height-sm', 'spacing-4', 'motion-duration-fast'],
    exampleJsx: "<DSRate label=\"体验评分\" defaultValue={4} />",
    rule: '提供评分标签，读数与交互状态分开。只读评分保留可读数值。', motion: '指针和键盘反馈沿组件的状态颜色。',
    states: ['default', 'hover', 'focus', 'selected', 'disabled', 'readonly'], variants: [defaultVariant, ['readonly', '只读评分'], ['disabled', '禁用']],
  },
  {
    id: 'swiper', name: '轮播', exportName: 'DSSwiper', sourcePath: sourceRoot + 'OptionalPatterns.tsx',
    category: 'media', group: '文件与媒体', description: '按顺序浏览一组内容。',
    tokens: ['text-secondary', 'spacing-8', 'spacing-12', 'motion-duration-standard'],
    exampleJsx: "<DSSwiper label=\"审核流程\" slides={[{id:'a',label:'选择版本',content:'选择当前项目版本'},{id:'b',label:'检查资料',content:'检查版本资料'}]} />",
    rule: '每页提供名称，允许用前一项和后一项按钮切换，以文字提示当前位置。', motion: '切换由用户触发。减少动态时省略淡入。',
    states: ['default', 'empty'], variants: [defaultVariant, ['controlled', '受控切换'], ['empty', '无内容']],
  },
  {
    id: 'guide', name: '步骤引导', exportName: 'DSGuide', sourcePath: sourceRoot + 'OptionalPatterns.tsx',
    category: 'feedback', group: '浮层与反馈', description: '逐步展示操作说明并允许退出。',
    tokens: ['surface-primary', 'text-primary', 'border-default', 'radius-container', 'shadow-overlay', 'motion-duration-standard'],
    exampleJsx: "<DSGuide label=\"说明\" steps={[{id:'scope',title:'选择范围',content:'先选择项目与版本。'}]} />",
    rule: '每步说明包含目标与操作，允许随时退出并返回启动位置。', motion: '普通模式淡入，减少动态时直接显示步骤。',
    states: ['default', 'open'], variants: [defaultVariant, ['steps', '分步说明']],
  },
  {
    id: 'sticky-tool', name: '固定工具栏', exportName: 'DSStickyTool', sourcePath: sourceRoot + 'OptionalPatterns.tsx',
    category: 'navigation', group: '导航', description: '在固定位置显示一组常用操作。',
    tokens: ['surface-primary', 'border-default', 'spacing-4', 'radius-container', 'shadow-base'],
    exampleJsx: "<DSStickyTool label=\"文档工具\" actions={[{id:'print',label:'打印',onPress:() => window.print()}]} />",
    rule: '为工具组和每个动作提供名称，维持 DOM 中的键盘顺序。', motion: '随滚动容器定位，触发动作沿按钮反馈。',
    states: ['default'], variants: [defaultVariant, ['actions', '多个操作']],
  },
]
export const WORKSPACE_ADDITIONS: LibraryAddition[] = [
  {
    id: 'token-inspector', name: '变量来源检查', exportName: 'DSTokenInspector', sourcePath: sourceRoot + 'WorkspacePatterns.tsx',
    category: 'data', group: '排版与工具', description: '并列检查一个设计变量的定义、解析值与来源。',
    tokens: ['text-primary','text-secondary','surface-secondary','radius-container','spacing-16','spacing-12','spacing-8','spacing-4'],
    rule: '保留变量名和来源。引用其他变量时同时呈现表达式与解析结果。', motion: '值与来源以文本即时更新。',
    exampleJsx: '<DSTokenInspector label="正文颜色" token="--text-primary" value="var(--ink)" resolvedValue="#262626" source="项目主题" />',
    states: ['default'], variants: [defaultVariant, ['alias','别名引用'], ['long','长变量值']],
  },
  {
    id: 'inheritance-field', name: '继承与覆盖字段', exportName: 'DSInheritanceField', sourcePath: sourceRoot + 'WorkspacePatterns.tsx',
    category: 'form', group: '表单', description: '调整页面数值覆盖，保留上层继承值与来源。',
    tokens: ['text-primary','text-secondary','spacing-12','spacing-4','radius-control','control-height-md'],
    rule: '用 null 表示沿用上层值。显式输入的 0 是有效的本层覆盖。', motion: '恢复继承或启用覆盖时同步更新值与来源。',
    exampleJsx: '<DSInheritanceField label="工作区边距" inheritedFrom="项目外框" inheritedValue={16} defaultValue={0} min={0} max={64} unit="px" />',
    states: ['default','focus','inherited','override','readonly'], variants: [defaultVariant, ['override','本页覆盖'], ['zero','显式零值'], ['readonly','只读']],
  },
]
export const CHART_ADDITIONS = [...ANALYTICAL_CHARTS, ...METRIC_CHARTS]
const taskAdditions: LibraryAddition[] = [
  {
    id:'mention', name:'提及', exportName:'DSMention', category:'form', group:'表单',
    sourcePath:'src/design-system/primitives/Mention/index.tsx', description:'在编辑位置输入触发字符，从候选列表插入成员或其他对象。',
    states:['default','focus','open','loading','empty','error','disabled','readonly'],
    tokens:['brand-primary','surface-primary','text-primary','border-default','radius-control'],
    variants:[defaultVariant,['prefilled','已有文本'],['triggers','多种触发符'],['loading','正在加载'],['empty','无匹配'],['error','加载失败'],['disabled','禁用'],['readonly','只读']],
    exampleJsx:'<DSMention label="复核意见" options={[{id:"research",label:"研究中心"}]} placeholder="输入 @ 提及成员" />',
    rule:'候选跟随当前光标处的查询。确认选项只替换该段输入；中文输入法确认候选时保留正在输入的文字。', motion:'键盘高亮与选取按实际输入状态变化。'
  },
  {
    id:'result', name:'结果页', exportName:'DSResult', category:'feedback', group:'浮层与反馈',
    sourcePath:'src/design-system/primitives/TaskPresentation/index.tsx', description:'在流程结束后显示结果、原因和下一步操作。',
    states:['default','success','error','warning','pending'],tokens:['surface-primary','text-primary','text-secondary','spacing-16'],
    variants:[defaultVariant,['error','任务失败'],['pending','等待处理'],['with-actions','下一步操作'],['long-text','长说明']],
    exampleJsx:'<DSResult status="success" title="资料已提交" description="可在复核记录中查看处理进度。" />',
    rule:'明确说明用户刚完成的任务与可执行的下一步。',motion:'显示结果时保留可读信息，使用文字与图标区分状态。'
  },
  {
    id:'page-header', name:'页头', exportName:'DSPageHeader', category:'layout', group:'布局',
    sourcePath:'src/design-system/primitives/TaskPresentation/index.tsx',description:'在同一边界组织当前页面的返回入口、标题、辅助信息和操作。',
    states:['default'],tokens:['text-primary','text-secondary','spacing-16','spacing-8'],
    variants:[['with-back-actions','返回与操作'],defaultVariant,['with-actions','有操作'],['with-back','可返回'],['long-text','长标题']],
    exampleJsx:'<DSPageHeader title="资料复核" description="核对职责和复核意见后提交。" meta="草稿" />',
    rule:'给返回和操作传入真实可执行的链接或按钮。长标题与元信息允许换行。',motion:'页面标题保持静止，交互由传入的控件承担。'
  },
]
export const LIBRARY_ADDITIONS = [...BENCHMARK_ADDITIONS, ...WORKSPACE_ADDITIONS, ...CHART_ADDITIONS, ...taskAdditions, ...TASK_EDITING_ADDITIONS, ...VISUAL_UPGRADE_ADDITIONS]

import { TASK_EDITING_ADDITIONS, taskEditingReferences } from './task-editing-additions'

export const libraryAddition = (id: string) => LIBRARY_ADDITIONS.find(item => item.id === id)

const metricReferences: Record<string, {name: string; url: string}> = {
  'box-plot-chart': {name:'Apache ECharts 箱线图', url:'https://echarts.apache.org/en/option.html#series-boxplot'},
  'treemap-chart': {name:'D3 Treemap', url:'https://d3js.org/d3-hierarchy/treemap'},
  'bullet-chart': {name:'Highcharts 子弹图', url:'https://www.highcharts.com/docs/chart-and-series-types/bullet-chart'},
  'sparkline-chart': {name:'Highcharts 迷你趋势图', url:'https://www.highcharts.com/demo/highcharts/sparkline'},
}
export function libraryAdditionReferences(id: string) {
  if(visualUpgradeReferences[id]) return visualUpgradeReferences[id]
  if(taskEditingReferences[id])return taskEditingReferences[id]
  if(id==='result')return [{name:'Arco Result',url:'https://arco.design/react/components/result'},{name:'Element Plus Result',url:'https://element-plus.org/en-US/component/result.html'}]
  if(id==='mention')return [{name:'Element Plus Mention',url:'https://element-plus.org/en-US/component/mention.html'},{name:'Ant Design Mentions',url:'https://ant.design/components/mentions/'}]
  if(id==='page-header')return [{name:'Element Plus Page Header',url:'https://element-plus.org/en-US/component/page-header.html'},{name:'Arco PageHeader',url:'https://arco.design/react/components/page-header'}]
  const analysis = ANALYTICAL_CHARTS.find(chart => chart.id === id)
  if (analysis) return analysis.references
  if (metricReferences[id]) return [metricReferences[id]]
  if (id === 'token-inspector') return [{name:'设计 Token 格式参考',url:'https://www.designtokens.org/tr/2025.10/format/'}]
  if (id === 'inheritance-field') return [{name:'NumberField 交互参考',url:'https://react-aria.adobe.com/NumberField'}]
  if (!BENCHMARK_ADDITIONS.some(item => item.id === id)) return []
  const family = id === 'avatar-group' ? 'avatar' : id === 'qr-code' ? 'qrcode' : id
  return [{name:'TDesign 组件参考',url:'https://github.com/Tencent/tdesign-react/tree/develop/packages/components/'+family}]
}
export function libraryAdditionStyles(item?: LibraryAddition) {
  if (!item) return 'src/runtime/vendor/runtime.css'
  if(item.sourcePath.endsWith('/SemanticTools.tsx')) return 'src/design-system/primitives/LibraryAdditions/SemanticTools.css'
  if(item.id === 'split-button' || item.id === 'context-menu') return 'src/design-system/primitives/Navigation/ActionMenus.css'
  if(item.id === 'menubar') return 'src/design-system/primitives/Navigation/Menubar.css'
  if (item.sourcePath.includes('/Mention/')) return 'src/design-system/primitives/Mention/Mention.css'
  if (item.sourcePath.includes('/TaskEditing/')) return 'src/design-system/primitives/TaskEditing/TaskEditing.css'
  if (item.sourcePath.includes('/TaskPresentation/')) return 'src/design-system/primitives/TaskPresentation/TaskPresentation.css'
  if (ANALYTICAL_CHARTS.some(chart => chart.id === item.id)) return 'src/design-system/primitives/AnalyticalCharts/AnalyticalCharts.css'
  if (METRIC_CHARTS.some(chart => chart.id === item.id)) return 'src/design-system/primitives/MetricCharts/MetricCharts.css'
  return item.sourcePath.replace(/\.tsx$/, '.css')
}
