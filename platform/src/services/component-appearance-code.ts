import { FIELD_DEMO_VARIANTS } from '../design-system/field-demo-variants'
import { APPEARANCE_DEMO_VARIANTS } from '../design-system/appearance-demo-variants'
import { CONTROL_USAGE } from '../data/control-usage'
import { taskComponentSnippet } from './task-component-code'
import { RUNTIME_COMPONENT_REGISTRY } from '../runtime/registry'
import { COMPONENT_COMPATIBILITY } from '../runtime/component-compatibility'
import {componentCodeSections} from './component-code-assembly'

type Snippet = { component: string; jsx: string; state?: string; imports?:string }
const fields: Record<string, string> = {
  input: 'DSInput', textarea: 'DSTextArea', select: 'DSSelect', 'combo-box': 'DSComboBox', autocomplete: 'DSAutocomplete',
}
const feedback: Record<string, string> = {
  tag: 'DSTag', badge: 'DSBadge', message: 'DSMessage', alert: 'DSAlert', notification: 'DSNotification', card: 'DSCard', surface: 'DSSurface',
}
const roles = [{id:'design',label:'设计'}, {id:'develop',label:'开发'}, {id:'review',label:'审核',disabled:true}]
const toneLabels = { neutral:'待分类', info:'处理中', success:'已完成', warning:'待核对', error:'处理失败' }

export function publishedVariantAllowed(variant: string, props: { name: string; type?: string }[] | undefined, componentId?:string) {
  if(variant==='with-icons'&&isChoiceId(componentId??''))return componentId==='checkbox'?!!props?.some(prop=>prop.name==='icon'):!!props?.some(prop=>prop.name==='options'&&prop.type?.includes('icon'))
  if(variant==='select-all'&&componentId==='checkbox-group')return ['value','onChange'].every(name=>props?.some(prop=>prop.name===name))
  if(componentId==='table') {
    const required=variant==='sorting'?['sort','onSortChange']:['selection','grouped-selection'].includes(variant)?['selectable','selectedRowKeys','onSelectionChange']:variant==='paged-selection'?['selectable','selectedRowKeys','onSelectionChange','pagination','footer']:variant==='pagination'?['pagination','footer']:variant==='grouped-fixed'?['stickyHeader']:[]
    if(!required.every(name=>props?.some(prop=>prop.name===name)))return false
  }
  if(componentId==='cascader') {
    if(variant==='controlled')return !!props?.some(prop=>prop.name==='value')
    if(variant==='disabled')return !!props?.some(prop=>prop.name==='disabled')
    if(variant==='readonly')return !!props?.some(prop=>prop.name==='readOnly')
    if(['selected','long-label'].includes(variant))return !!props?.some(prop=>prop.name==='defaultValue')
  }
  if(componentId==='descriptions' && variant==='compact')return !!props?.some(prop=>prop.name==='compact')
  if(componentId==='descriptions' && variant==='vertical')return !!props?.some(prop=>prop.name==='layout')
  if(componentId==='meter' && variant==='gauge')return !!props?.some(prop=>prop.name==='appearance'&&prop.type?.includes('circle'))
  if(componentId==='drop-zone' && variant==='queue')return !!props?.some(prop=>prop.name==='maxBytes')&&props.some(prop=>prop.name==='onError')
  if (variant === 'password') return !!props?.some(prop => prop.name === 'type') && props.some(prop => prop.name === 'autoComplete')
  if (variant === 'upload-tasks') return !!props?.some(prop => prop.name === 'onRetry')
  if (variant === 'descriptions-compact') return !!props?.some(prop => prop.name === 'compact')
  if (variant === 'descriptions-vertical') return !!props?.some(prop => prop.name === 'layout')
  if (variant === 'business-data') return !!props?.some(prop => prop.name === 'seriesLabels')
  if (variant.startsWith('choice-')) return !!props?.some(prop => prop.name === 'appearance' && (prop.type?.includes(variant.slice(7)) || (!['choice-pill','choice-tag'].includes(variant)&&prop.type?.includes('ChoiceAppearance'))))
  if (['field-sm', 'field-md', 'field-lg'].includes(variant)) return !!props?.some(prop => prop.name === 'appearance') && props.some(prop => prop.name === 'size')
  if (variant.startsWith('field-') || variant.startsWith('appearance-')) return props?.some(prop => prop.name === 'appearance') ?? false
  return true
}

/** A composed example must not advertise imports absent from the selected package. */
export function componentExampleDependencies(id:string,variant:string):string[] {
  const canonical=(value:string)=>COMPONENT_COMPATIBILITY.find(item=>item.componentId===value)?.canonicalComponentId??value
  const snippet=taskComponentSnippet(id,variant,false)??(isChoiceId(id)?choiceSnippet(id,variant,false,choiceStyleForVariant(variant)):undefined)
  if(!snippet)return [canonical(id)]
  const names=(snippet.component+(isChoiceId(id)&&variant==='loading'?', DSLoading':'')).match(/\bDS[A-Z][A-Za-z0-9]*\b/g)??[]
  return [...new Set(names.flatMap(name=>{
    const alias=COMPONENT_COMPATIBILITY.find(item=>item.runtimeExport===name)
    if(alias)return [alias.canonicalComponentId]
    const found=Object.values(RUNTIME_COMPONENT_REGISTRY).find(item=>item.runtimeExport===name)
    return found?[canonical(found.id)]:[]
  }))]
}

function fieldSnippet(id: string, variant: string, disabled: boolean): Snippet {
  const component = fields[id]
  const attrs: string[] = []
  const choice = FIELD_DEMO_VARIANTS[id].some(item => item.id === variant)
  const appearance = variant === 'field-soft' ? 'soft' : variant === 'field-underline' ? 'underline' : 'outline'
  const size = variant === 'field-sm' ? 'sm' : variant === 'field-lg' ? 'lg' : 'md'
  const combo = id === 'combo-box' || id === 'autocomplete'
  const text = id === 'input' || id === 'textarea'
  const label = id === 'input' ? '项目名称' : id === 'textarea' ? '项目说明' : combo ? '搜索职责' : '职责'
  attrs.push('label='+JSON.stringify(label))
  if (choice) {
    attrs.push('appearance="'+appearance+'"')
    if(id === 'input' || id === 'select') attrs.push('size="'+size+'"')
  }
  if (disabled || variant === 'disabled') attrs.push(combo?'isDisabled':'disabled')
  if (variant === 'readonly') attrs.push(combo?'isReadOnly':'readOnly')
  if (variant === 'required') attrs.push('required')
  if (variant === 'invalid') {
    attrs.push(combo?'isInvalid':'invalid')
    attrs.push('errorMessage='+JSON.stringify(text ? (id === 'input' ? '请输入有效的项目名称' : '说明不能少于 10 个字') : combo ? '请选择有效职责' : '请选择职责'))
  }
  if (text) {
    attrs.push('placeholder='+JSON.stringify('请输入'+label))
    if (variant === 'readonly' || variant === 'filled') attrs.push('defaultValue='+JSON.stringify(id === 'input' ? '资源管理平台' : '用于统一项目组件与页面模板的视觉规范。'))
    if (id === 'input' && !choice) attrs.push('clearable')
    if (variant === 'adornments') attrs.push('prefix="https://"','suffix=".com"')
    if (variant === 'max-length') {
      const limit = id === 'input' ? 8 : 30
      attrs.push('maxLength={'+limit+'}', 'description="最多 '+limit+' 个字符"')
    }
  } else if (combo) {
    attrs.push('options={'+JSON.stringify(variant === 'no-results' ? [] : roles)+'}')
    if (variant === 'selected' || variant === 'readonly') attrs.push('defaultSelectedKey="design"')
    if (variant === 'no-results') attrs.push('defaultInputValue="不存在的职责"')
  } else {
    attrs.push('placeholder="'+(choice?'请选择职责':'请选择')+'"')
    const items = variant === 'empty' ? [] : roles.map(({ id: value, label: name, disabled: unavailable }) => ({
      value, label: variant === 'long-option' ? name+'：跨部门资源协作与发布审批流程中的长选项名称' : name,
      disabled: choice || variant === 'disabled-option' ? unavailable : undefined,
    }))
    attrs.push('options={'+JSON.stringify(items)+'}')
    if (['selected','readonly','required','clearable','long-option'].includes(variant)) attrs.push('defaultValue="design"')
    if (['readonly','required','clearable'].includes(variant)) attrs.push('clearable')
  }
  return {component, jsx:'<'+component+'\n        '+attrs.join('\n        ')+'\n      />'}
}

function surfaceSnippet(id: string, variant: string, disabled: boolean): Snippet | undefined {
  if (!feedback[id]) return
  if (!APPEARANCE_DEMO_VARIANTS[id]?.some(item => item.id === variant)) {
    const component=feedback[id]
    if (id==='tag' && ['removable','disabled'].includes(variant)) {
      return {component,state:'  const [visible, setVisible] = useState(true)\n',jsx:'{visible && <DSTag label="设计"'+(disabled||variant==='disabled'?' disabled':'')+' onRemove={() => setVisible(false)}>设计</DSTag>}'}
    }
    if (['success','warning','error'].includes(variant)) {
      const tone=variant as 'success'|'warning'|'error'
      if(id==='badge')return {component,jsx:'<DSBadge tone="'+tone+'">'+({success:'成功',warning:'警告',error:'错误'})[tone]+'</DSBadge>'}
      if (['alert','message','notification'].includes(id)) {
        const title={success:'保存成功',warning:'请核对输入',error:'操作失败'}[tone]
        const body={success:'更改已保存。',warning:'部分内容需要确认。',error:'请检查输入后重试。'}[tone]
        return {component,jsx:'<'+component+' title="'+title+'" tone="'+tone+'">'+body+'</'+component+'>'}
      }
    }
    if (id==='surface' && variant==='subtle')return {component,jsx:'<DSSurface style={{ background:"var(--surface-subtle)", padding:16 }}>内容表面</DSSurface>'}
    if (id==='notification' && variant==='persistent')return {component,jsx:'<DSNotification title="资料可用" duration={0}>请核对版本后取用。</DSNotification>'}
    return {component,jsx:CONTROL_USAGE[id]}
  }
  const component = feedback[id], style = variant.slice('appearance-'.length)
  const surface = id === 'card' || id === 'surface'
  const appearance = surface
    ? (['raised','plain','subtle'].includes(style) ? style : 'outline')
    : (['outline','removable'].includes(style) ? 'outline' : style === 'filled' ? 'filled' : 'soft')
  const body = style === 'long' ? '跨部门年度资源核验与归档：请确认资料所属项目及版本，保留完整说明与处理入口。' : '所有结果均来自当前查询，可返回资料目录查看。'
  const tones = style === 'semantic' ? Object.keys(toneLabels) as (keyof typeof toneLabels)[] : ['info'] as const
  const state = style === 'removable' ? '  const [visible, setVisible] = useState(true)\n' : undefined
  const compact = style === 'compact' ? ' compact' : ''
  let jsx: string
  if (surface) {
    const title = id === 'card' ? ' title="资源信息"' : ''
    jsx = '<'+component+title+' appearance="'+appearance+'"'+compact+'>'+body+'</'+component+'>'
  } else {
    const elements = tones.filter(tone=>tone !== 'neutral' || id === 'tag' || id === 'badge').map(tone=>{
      const label = toneLabels[tone]
      const tag = id === 'tag' || id === 'badge'
      const props = 'tone="'+tone+'" appearance="'+appearance+'"'+compact+(tag ? '' : ' title="'+label+'"')
      const removable = style === 'removable' ? ' onRemove={() => setVisible(false)}' : ''
      const disabledTag = id === 'tag' && disabled ? ' disabled' : ''
      return '<'+component+' '+props+removable+disabledTag+'>'+(tag && style !== 'long' ? label : body)+'</'+component+'>'
    })
    jsx=elements.length===1?elements[0]:elements.map(s=>'      '+s).join('\n').trimStart()
    if (state) jsx='{visible && '+jsx+'}'
  }
  return {component, jsx, state}
}

function choiceSnippet(id: 'radio' | 'checkbox' | 'checkbox-group', variant: string, disabled: boolean, style: ChoiceStyle): Snippet {
  if(id==='checkbox-group'&&variant==='select-all')return {component:'DSCheckbox, DSCheckboxGroup, DSButton',state:'  const options = '+JSON.stringify(choiceSelectionOptions)+'\n  const keys = options.map(option=>option.value)\n  const [selected,setSelected] = useState(keys.slice(0,2))\n',jsx:'<div style={{display:"grid",gap:"var(--spacing-12,12px)",inlineSize:"100%",minInlineSize:0}}><DSCheckbox label="全选权限" checked={selected.length===keys.length} indeterminate={selected.length>0&&selected.length<keys.length} onChange={all=>setSelected(all?[...keys]:[])} disabled={'+disabled+'} appearance='+JSON.stringify(style.appearance??'default')+' size='+JSON.stringify(style.size??'md')+'/><DSCheckboxGroup label="逐项权限" options={options} value={selected} onChange={setSelected} disabled={'+disabled+'} appearance='+JSON.stringify(style.appearance??'default')+' size='+JSON.stringify(style.size??'md')+' orientation='+JSON.stringify(style.orientation??'horizontal')+'/><div><DSButton size="sm" variant="tertiary" disabled={'+disabled+'} onClick={()=>setSelected([])}>清空选择</DSButton></div><output role="status">已选择 {selected.length}/{keys.length} 项</output></div>'}
  const component = id === 'radio' ? 'DSRadio' : id === 'checkbox' ? 'DSCheckbox' : 'DSCheckboxGroup'
  const build = id === 'radio' ? radioExample : id === 'checkbox' ? checkboxExample : checkboxGroupExample
  const attrs = Object.entries(build(variant, disabled, style))
    .filter(([, value]) => value !== undefined)
    .map(([name, value]) => name==='icon'?'icon={'+choiceIconMarkup(0)+'}':name==='options'&&variant==='with-icons'?'options={['+(value as Array<{value:string;label:string;description?:string;disabled?:boolean;icon?:unknown}>).map(({icon,...option},index)=>'{...'+JSON.stringify(option)+',icon:'+choiceIconMarkup(index)+'}').join(',')+']}':typeof value === 'string' ? name+'='+JSON.stringify(value) : value === true ? name : name+'={'+JSON.stringify(value)+'}')
  return { component, jsx: '<'+component+'\n        '+attrs.join('\n        ')+'\n      />' }
}

export function publishedTableCodeAllowed(props:{name:string}[]|undefined,variant='default') {
  const required=['columns','data','variant','loading','emptyState','sort','onSortChange','rowKey','density','selectable','selectedRowKeys','onSelectionChange',...(['pagination','paged-selection'].includes(variant)?['pagination','footer']:[]),...(variant.startsWith('grouped-')?['pagination','footer','stickyHeader']:[])]
  return required.every(name=>props?.some(prop=>prop.name===name))
}

export function componentAppearanceCode(id: string, variant: string, disabled: boolean, projectId?: string, style = choiceStyleForVariant(variant),tableOptions?:Parameters<typeof taskComponentSnippet>[3],buttonOptions?:Parameters<typeof taskComponentSnippet>[4]) {
  let snippet = taskComponentSnippet(id, variant, disabled,tableOptions,buttonOptions) ?? (isChoiceId(id) ? choiceSnippet(id, variant, disabled, style) : fields[id] ? fieldSnippet(id, variant, disabled) : surfaceSnippet(id, variant, disabled))
  if (!snippet) return
  if(isChoiceId(id)&&variant==='loading')snippet={...snippet,component:snippet.component+', DSLoading',jsx:'<div style={{display:"grid",justifyItems:"start",gap:"var(--spacing-8,8px)",inlineSize:"fit-content",maxInlineSize:"100%"}}>'+snippet.jsx+'<div style={{whiteSpace:"nowrap"}}><DSLoading size="sm" label="加载中"/></div></div>'}
  const pkg = JSON.stringify('@design-workspace/'+(projectId ?? 'catalog-acceptance'))
  const stylesheet = JSON.stringify('@design-workspace/'+(projectId ?? 'catalog-acceptance')+'/style.css')
  const intro = projectId ? '' : '// 完整演示包。接入项目时使用已下载的项目包名。\n'
  const sections=componentCodeSections(snippet)
  return intro+sections.imports+'import { ProjectTheme, '+snippet.component+' } from '+pkg+'\nimport '+stylesheet+
    '\n\nexport default function Example() {\n'+sections.state+'  return (\n    <ProjectTheme>\n      '+snippet.jsx+'\n    </ProjectTheme>\n  )\n}\n'
}
import { checkboxExample, checkboxGroupExample, radioExample, choiceStyleForVariant, isChoiceId, choiceIconMarkup, choiceSelectionOptions, type ChoiceStyle } from '../design-system/choice-demo'
