import { ANALYTICAL_CHART_IDS } from '../data/analytical-chart-additions'
import { METRIC_CHARTS } from '../data/metric-chart-additions'
import { AnalyticalChartExample } from '../design-system/primitives/AnalyticalCharts/AnalyticalChartExample'
import { MetricChartExample } from '../design-system/primitives/MetricCharts/MetricChartExample'
import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { usePreviewVariables } from '../design-system/theme/preview-context'
import { publicAssetUrl } from '../services/environment'
import * as C from '../design-system/primitives/LibraryAdditions/CatalogAdditions'
import { TreeSelectDemo } from '../design-system/primitives/LibraryAdditions/TreeSelect.demo'
import { TransferDemo } from '../design-system/primitives/LibraryAdditions/Transfer.demo'
import { NotificationDemo } from '../design-system/primitives/LibraryAdditions/Notification.demo'
import { DSButton } from '../design-system/primitives/Button'
import { CopyButtonDemo } from '../design-system/primitives/LibraryAdditions/CopyButton.demo'
import { FieldsetDemo, VisuallyHiddenDemo } from '../design-system/primitives/LibraryAdditions/SemanticTools.demo'
import { NavigationActionExample } from '../design-system/primitives/Navigation/ActionMenuExamples'
import { MultiSelectExample } from '../design-system/primitives/LibraryAdditions/MultiSelectExample'
import { AspectRatioDemo } from '../design-system/primitives/LibraryAdditions/AspectRatio.demo'
import { MenubarExample } from '../design-system/primitives/Navigation/MenubarExample'
import { TypographyRolesExample } from '../design-system/primitives/LibraryAdditions/TypographyRolesExample'
import { DSTextArea } from '../design-system/primitives/TextField'

const events = [
  { id: 'draft', title: '创建草稿', date: '11 月 20 日', dateTime: '2026-11-20', description: '产品团队提交首版方案。' },
  { id: 'review', title: '设计复核', current: true, date: '11 月 25 日', dateTime: '2026-11-25', description: '核对组件状态和主题。' },
]
const members = ['林夏','沈宇','周岚','刘青','陈露'].map(name => ({ id: name, name }))
const slides = [
  { id: 'outline', label: '页面结构', content: <strong>页面结构</strong> },
  { id: 'colors', label: '项目主题', content: <strong>项目主题</strong> },
  { id: 'review', label: '交付检查', content: <strong>交付检查</strong> },
]

function ScrollExample({ componentId, variant }: { componentId: string; variant: string }) {
  const scroll = useRef<HTMLDivElement>(null)
  const prefix = useId()
  const [current, setCurrent] = useState(variant === 'current' ? 1 : 0)
  const [message, setMessage] = useState('')
  const items = ['项目概述', '设计资源', '复核记录'].map((label, n) => ({ id: prefix + n, label }))
  const sections = items.map((item, n) => <section key={item.id} id={item.id} style={{ minHeight: 88 }}>
    <h3>{item.label}</h3><p>{['查看本次设计工作涉及的范围。','检查所用组件及主题规则。','对照验收结果和待办事项。'][n]}</p></section>)
  return <div style={{ maxWidth: 560, width: '100%' }}>
    {componentId === 'anchor' && <C.DSAnchor label="页面目录" items={items} currentId={items[current].id} onNavigate={id => setCurrent(items.findIndex(item => item.id === id))} />}
    <div ref={scroll} tabIndex={0} role="region" aria-label="可滚动的项目说明" style={{ overflow: 'auto', maxHeight: 154, padding: 'var(--spacing-8)' }}>
      {componentId === 'affix' && <C.DSAffix offset={variant === 'container' ? 8 : 0}><div style={{ background: 'var(--surface-primary)' }}>项目工作记录</div></C.DSAffix>}
      {sections}
    </div>
    {componentId === 'sticky-tool' && <div style={{ paddingBlockStart: 'var(--spacing-8)' }}><C.DSStickyTool label="文档工具" actions={[
        { id: 'top', label: '回到首节', onPress: () => scroll.current?.scrollTo({ top: 0 }) },
        ...(variant === 'actions' ? [{ id: 'save', label: '标记已读', onPress: () => setMessage('已标记为已读') }] : []),
      ]} /></div>}
    {componentId === 'back-top' && <C.DSBackTop containerRef={scroll} threshold={variant === 'container' ? 32 : 0} />}
    {message && <p role="status">{message}</p>}
  </div>
}
function CommentExample({ threaded }: { threaded: boolean }) {
  const [editing, setEditing] = useState(false)
  const [reply, setReply] = useState('')
  const [saved, setSaved] = useState<string[]>([])
  return <><C.DSComment author="设计负责人" date="11 月 25 日" onReply={() => setEditing(true)}
    replies={(threaded || saved.length > 0) && <>{threaded && <C.DSComment author="项目成员">已核对公开组件示例。</C.DSComment>}
      {saved.map((text, i) => <C.DSComment key={i} author="我">{text}</C.DSComment>)}</>}>请核对本次版本的交互状态。</C.DSComment>
    {editing && <form onSubmit={e => { e.preventDefault(); if (reply.trim()) { setSaved([...saved, reply.trim()]); setReply(''); setEditing(false) } }}>
      <DSTextArea label="回复内容" value={reply} onChange={setReply} /><DSButton type="submit" disabled={!reply.trim()}>提交回复</DSButton>
      <DSButton onClick={() => setEditing(false)}>取消</DSButton></form>}</>
}

function ScopedTokenExample({variant}:{variant:string}) {
  const variables = usePreviewVariables() as Record<string,string>
  const scope = useRef<HTMLDivElement>(null)
  const [reading,setReading] = useState({value:'',resolved:''})
  const token = variant === 'long' ? '--project-document-reading-surface-text-primary' : variant === 'alias' ? '--example-document-ink' : '--text-primary'
  const alias = token !== '--text-primary'
  const declaration = alias ? 'var(--text-primary)' : variables[token]
  useLayoutEffect(()=>{
    if (!scope.current) return
    const style=getComputedStyle(scope.current)
    setReading({value:declaration ?? style.getPropertyValue(token).trim(),resolved:style.color})
  },[token,declaration,variables['--text-primary']])
  return <div ref={scope} style={{...(alias ? {[token]:declaration} : {}),color:'var('+token+')'} as CSSProperties}>
    <C.DSTokenInspector label="正文颜色" token={token} value={reading.value} resolvedValue={reading.resolved}
      source={alias?'示例引用当前主题':'当前预览主题'} />
  </div>
}

export function CatalogAdditionExample({ componentId, variant = 'default', disabled = false }: { componentId: string; variant?: string; disabled?: boolean }) {
  const [slide, setSlide] = useState(1)
  const id = useId()
  if(componentId === 'copy-button') return <CopyButtonDemo variant={variant} disabled={disabled}/>
  if(componentId === 'fieldset') return <FieldsetDemo variant={variant} disabled={disabled}/>
  if(componentId === 'visually-hidden') return <VisuallyHiddenDemo/>
  if(componentId === 'split-button' || componentId === 'context-menu') return <NavigationActionExample componentId={componentId} variant={disabled?'disabled':variant}/>
  if(componentId === 'multi-select') return <MultiSelectExample variant={disabled?'disabled':variant}/>
  if(componentId === 'aspect-ratio') return <AspectRatioDemo variant={variant} disabled={disabled}/>
  if(componentId === 'menubar') return <MenubarExample variant={disabled?'disabled':variant}/>
  if(componentId === 'typography' && variant === 'roles') return <TypographyRolesExample/>
  if (ANALYTICAL_CHART_IDS.includes(componentId)) return <AnalyticalChartExample id={componentId} variant={variant} disabled={disabled} />
  if (METRIC_CHARTS.some(chart => chart.id === componentId)) return <MetricChartExample id={componentId} demoVariant={variant} />
  switch (componentId) {
    case 'command-palette': case 'segmented': case 'rich-text-editor': return <TaskEditingExample key={componentId + variant} id={componentId} variant={variant} disabled={disabled} />
    case 'mention': return <MentionDemo variant={variant} disabled={disabled} />
    case 'result':
    case 'page-header': return <TaskPresentationExample id={componentId} variant={variant} disabled={disabled} />
    case 'inheritance-field': return <C.DSInheritanceField key={variant} label="页面内边距" unit="px" inheritedFrom="项目设置" inheritedValue={16} defaultValue={variant === 'zero' ? 0 : variant === 'override' ? 24 : null} min={0} max={96} readOnly={variant === 'readonly'} />
    case 'token-inspector': return <ScopedTokenExample variant={variant} />
    case 'tree-select': return <TreeSelectDemo variant={variant} disabled={disabled}/>
    case 'transfer': return <TransferDemo variant={variant} disabled={disabled}/>
    case 'notification': return <NotificationDemo variant={variant} disabled={disabled}/>
    case 'timeline': return <C.DSTimeline label="项目进度" items={variant === 'empty' ? [] : events} />
    case 'statistic': return <C.DSStatistic label="已处理记录" value={variant === 'empty' ? null : 18342} unit="条" loading={variant === 'loading'} format={{ useGrouping: variant === 'formatted' }} />
    case 'avatar-group': return <C.DSAvatarGroup label="项目成员" members={variant === 'empty' ? [] : members} max={variant === 'overflow' ? 2 : 5} />
    case 'typography': return <C.DSTypography as={variant === 'copy' ? 'p' : 'h3'} copyText={variant === 'copy' ? '本周设计复核' : undefined}>本周设计复核</C.DSTypography>
    case 'qr-code': return <C.DSQRCode label="组件资料二维码" value={variant === 'error' ? '码'.repeat(3000) : variant === 'empty' ? '' : variant === 'text' ? '组件规范 · 审核通过' : 'https://example.org/design'} />
    case 'watermark': return <C.DSWatermark text={variant === 'custom' ? '设计复核' : '内部草稿'}><p style={{ padding: 'var(--spacing-24)', minHeight: 90 }}>项目设计规范 · 预览稿</p></C.DSWatermark>
    case 'image': return <C.DSImage src={variant === 'error' ? 'data:image/png;base64,AAAA' : publicAssetUrl('assets/hj-logo-112.png')} alt="设计平台标识" width={88} height={88} />
    case 'affix': case 'anchor': case 'back-top': case 'sticky-tool': return <ScrollExample key={componentId + variant} componentId={componentId} variant={variant} />
    case 'range-input': return <C.DSRangeInput label="处理量范围" unit="条" defaultValue={variant === 'invalid' ? [80, 20] : [10, 40]} disabled={disabled || variant === 'disabled'} readOnly={variant === 'readonly'} />
    case 'comment': return <CommentExample threaded={variant === 'reply'} />
    case 'rate': return <C.DSRate label="体验评分" defaultValue={4} disabled={disabled || variant === 'disabled'} readOnly={variant === 'readonly'} />
    case 'swiper': return <C.DSSwiper label="复核流程" slides={variant === 'empty' ? [] : slides} index={variant === 'controlled' ? slide : undefined} onIndexChange={setSlide} />
    case 'guide': return <><p id={id + '-scope'}>项目范围</p><p id={id + '-assets'}>当前资料</p>
      <C.DSGuide steps={[{ id: 'scope', targetId: id + '-scope', title: '确认范围', content: '先确认项目和版本。' },
        ...(variant === 'steps' ? [{ id: 'assets', targetId: id + '-assets', title: '查阅资料', content: '在当前范围内查阅组件与使用规则。' }] : [])]} /></>
    default: return null
  }
}

import { MentionDemo } from '../design-system/primitives/Mention/Mention.demo'
import { TaskPresentationExample } from '../design-system/primitives/TaskPresentation/TaskPresentation.demo'
import { TaskEditingExample } from '../design-system/primitives/TaskEditing/TaskEditing.demo'
