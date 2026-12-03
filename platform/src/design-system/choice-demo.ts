import type { DSCheckboxGroupProps, DSCheckboxProps, DSRadioProps } from './primitives/Forms'
import {createElement} from 'react'

export type ChoiceId = 'radio' | 'checkbox' | 'checkbox-group'
export type ChoiceStyle = Pick<DSRadioProps, 'appearance' | 'size' | 'orientation'>
export const choiceAppearances = [
  { value: 'default', label: '标准' },
  { value: 'button-outline', label: '按钮 · 描边' },
  { value: 'button-filled', label: '按钮 · 实心' },
  { value: 'card', label: '选项卡片' },
  { value: 'pill', label: '胶囊' },
  { value: 'tag', label: '标签' },
] as const
export const choiceVariants = choiceAppearances.slice(1).map(item => ({ id: 'choice-' + item.value, label: item.label }))

export function isChoiceId(id: string): id is ChoiceId {
  return id === 'radio' || id === 'checkbox-group' || id === 'checkbox'
}

export function readChoiceStyle(params: URLSearchParams, variant: string): ChoiceStyle {
  const raw = params.get('appearance') ?? variant.replace(/^choice-/, '')
  const size = params.get('size')
  const orientation = params.get('orientation')
  return {
    appearance: choiceAppearances.find(option => option.value === raw)?.value ?? 'default',
    size: size === 'lg' || size === 'sm' ? size : 'md',
    orientation: orientation === 'vertical' || orientation === 'horizontal' ? orientation : undefined,
  }
}

const roles = [
  {value: 'design', label: '设计', description: '维护设计规范与组件。'},
  {value: 'develop', label: '开发', description: '在项目中实现和集成组件。'},
  {value: 'review', label: '审核', description: '当前不可分配此职责。', disabled: true},
]

export const choiceIconPaths=['M3 2h7l3 3v9H3Z M10 2v3h3','M2 4h5l2 2h5v8H2Z','M8 2 13 4v4c0 3-5 6-5 6S3 11 3 8V4Z']
export function choiceIcon(index:number){return createElement('svg',{width:16,height:16,viewBox:'0 0 16 16',fill:'none',stroke:'currentColor',strokeWidth:1.5,'aria-hidden':true,focusable:false},createElement('path',{d:choiceIconPaths[index%choiceIconPaths.length]}))}
export function choiceIconMarkup(index:number){return '<svg width={16} height={16} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true" focusable="false"><path d='+JSON.stringify(choiceIconPaths[index%choiceIconPaths.length])+'/></svg>'}
export const choiceSelectionOptions=[{value:'search',label:'资料检索'},{value:'review',label:'方案复核'},{value:'export',label:'资源导出'}]
export const choiceSelectionKeys=choiceSelectionOptions.map(option=>option.value)

function choiceFlags(variant: string, disabled: boolean, style: ChoiceStyle) {
  return {
    appearance: style.appearance, size: style.size,
    disabled: disabled || variant.includes('disabled') || undefined,
    loading: variant === 'loading' || undefined,
    invalid: variant === 'invalid' || undefined,
  }
}

export function radioExample(variant: string, disabled: boolean, style: ChoiceStyle): DSRadioProps {
  return {
    label: '职责', ...choiceFlags(variant, disabled, style), orientation: style.orientation ?? 'horizontal',
    defaultValue: variant.startsWith('selected') || variant.startsWith('choice-') || variant==='with-icons' ? 'design' : undefined,
    options: roles.map(({description, ...item},index) => ({...item,...(style.appearance === 'card'?{description}:{}),...(variant==='with-icons'?{icon:choiceIcon(index)}:{})})),
    errorMessage: variant === 'invalid' ? '请选择职责' : undefined,
  }
}

export function checkboxGroupExample(variant: string, disabled: boolean, style: ChoiceStyle): DSCheckboxGroupProps {
  const { options, orientation } = radioExample(variant, disabled, style)
  return {
    ...choiceFlags(variant, disabled, style), label: '权限', options, orientation,
    defaultValue: variant.startsWith('selected') || variant==='with-icons' ? ['design', 'develop'] : variant.startsWith('choice-') ? ['design'] : undefined,
    errorMessage: variant === 'invalid' ? '请至少选择一项权限' : undefined,
  }
}

export function checkboxExample(variant: string, disabled: boolean, style: ChoiceStyle): DSCheckboxProps {
  return {
    label: '接收通知', ...choiceFlags(variant, disabled, style),
    description: style.appearance === 'card' ? '项目资料更新时通知我。' : undefined,
    icon:variant==='with-icons'?choiceIcon(0):undefined,
    defaultChecked: variant.startsWith('checked') || variant.startsWith('choice-') || undefined,
    indeterminate: variant.startsWith('indeterminate') || undefined,
    errorMessage: variant === 'invalid' ? '请确认此选项' : undefined,
  }
}

export function choiceStyleForVariant(variant: string): ChoiceStyle {
  return readChoiceStyle(new URLSearchParams(), variant)
}

