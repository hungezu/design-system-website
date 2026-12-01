import { ScopedPopover as Popover } from '../../theme/PreviewScope'
import type { ComponentProps, CSSProperties, ReactNode } from 'react'
import { NumberField, SearchField, Label, Input, Group, Button, Text, FieldError, ComboBox, ListBox, ListBoxItem, Slider, SliderOutput, SliderTrack, SliderThumb, ProgressBar, Meter, TokenField, TokenInput, Token } from 'react-aria-components'
import { TokenFieldValue, type TokenFieldProps, type TokenSegment } from 'react-aria-components/TokenField'
import { Add, Minus } from 'reicon-react'
import { DSIcon } from '../../../runtime/vendor/runtime.js'
import { DSIconAction } from '../IconAction'
import { OptionContent } from '../Select/OptionContent'
import type { FieldAppearance } from '../FieldAppearance'
import '../Select/Select.css'
import '../TextField/TextField.css'
import './Fields.css'

type Common = { label: string; description?: string; errorMessage?: ReactNode }
export type DSNumberFieldProps = Omit<ComponentProps<typeof NumberField>, 'children' | 'className'> & Common
export function DSNumberField({ label, description, errorMessage, ...props }: DSNumberFieldProps) {
  return <NumberField {...props} className="owned-number owned-field-stack"><Label className="owned-field-label">{label}</Label><Group className="owned-control-row owned-number__control"><Button slot="decrement" aria-label="减少"><Minus className="owned-number__step-icon" size={14} weight="Outline" strokeWidth={1.5} aria-hidden="true" /></Button><Input /><Button slot="increment" aria-label="增加"><Add className="owned-number__step-icon" size={14} weight="Outline" strokeWidth={1.5} aria-hidden="true" /></Button></Group>{description && <Text slot="description" className="owned-field-description">{description}</Text>}<FieldError className="owned-field-error">{errorMessage}</FieldError></NumberField>
}
export type DSSearchFieldProps = Omit<ComponentProps<typeof SearchField>, 'children' | 'className' | 'type'> & Common
export function DSSearchField({ label, description, errorMessage, ...props }: DSSearchFieldProps) {
  // SearchField injects clearButtonProps through React Aria ButtonContext; DSIconAction consumes that context.
  return <SearchField {...props} className="owned-search owned-field-stack">{({ isEmpty }) => <><Label className="owned-field-label">{label}</Label><Group className="owned-control-row"><DSIcon name="search" className="owned-control-row__leading" size="sm" decorative /><Input type="search" />{!isEmpty && !props.isReadOnly && <DSIconAction className="owned-search__clear" semantic="clear-input" iconWeight="filled" compact aria-label={`清空${label}`} />}</Group>{description && <Text slot="description" className="owned-field-description">{description}</Text>}<FieldError className="owned-field-error">{errorMessage}</FieldError></>}</SearchField>
}
export interface DSTokenFieldToken<T = unknown> { id:string; label:string; value?:T }
export type DSTokenFieldProps<T = unknown> = Omit<TokenFieldProps<TokenFieldValue<T>>, 'children' | 'className' | 'defaultValue'> & {
  label: string
  description?: string
  defaultValue?: TokenFieldValue<T>
  defaultTokens?: DSTokenFieldToken<T>[]
  defaultText?: string
  renderToken?: (segment: TokenSegment<T>) => ReactNode
}
/** Rich text input with immutable inline tokens. Values are represented by React Aria TokenFieldValue. */
export function DSTokenField<T = unknown>({ label, description, defaultValue, defaultTokens=[], defaultText='', renderToken, ...props }: DSTokenFieldProps<T>) {
  const segments=[
    ...defaultTokens.map(token=>({type:'token' as const,text:token.label,value:token.value??token.id as T})),
    {type:'text' as const,text:defaultText},
  ]
  const lastIndex=segments.length-1
  const initialValue=defaultValue??new TokenFieldValue<T>(segments,{selectedRange:new TokenFieldValue.SelectedRange({index:lastIndex,offset:segments[lastIndex].text.length})})
  return <TokenField {...props} defaultValue={initialValue} className="owned-token-field owned-field-stack">
    <Label className="owned-field-label">{label}</Label>
    <TokenInput className="owned-token-input">{segment => <Token className="owned-token">{renderToken?.(segment) ?? segment.text}</Token>}</TokenInput>
    {description && <Text slot="description" className="owned-field-description">{description}</Text>}
  </TokenField>
}
export type DSComboBoxProps = Omit<ComponentProps<typeof ComboBox>, 'children' | 'className' | 'items' | 'defaultItems'> & Common & { appearance?: FieldAppearance; options: { id: string; label: string; disabled?: boolean }[] }
export function DSComboBox({ label, options, description, errorMessage, appearance='outline', ...props }: DSComboBoxProps) {
  return <ComboBox {...props} data-field-appearance={appearance} className="owned-combobox owned-field-stack" disabledKeys={options.filter(x=>x.disabled).map(x=>x.id)}><Label className="owned-field-label">{label}</Label><Group className="owned-control-row"><Input /><Button className="owned-combobox__indicator" aria-label={`展开${label}`}><DSIcon name="chevron-down" className="owned-select__chevron" size="xs" decorative /></Button></Group>{description && <Text slot="description" className="owned-field-description">{description}</Text>}<FieldError className="owned-field-error">{errorMessage}</FieldError><Popover className="owned-select__popover"><ListBox items={options} className="owned-select__listbox" renderEmptyState={()=>'暂无匹配选项'}>{item=><ListBoxItem id={item.id} textValue={item.label} className="owned-select__option"><OptionContent>{item.label}</OptionContent></ListBoxItem>}</ListBox></Popover></ComboBox>
}
export type DSSliderProps = Omit<ComponentProps<typeof Slider>, 'children' | 'className'> & { label: string }
export function DSSlider({ label, ...props }: DSSliderProps) {
  return <Slider {...props} className="owned-slider"><Label>{label}</Label><SliderOutput />
    <SliderTrack>{({state})=>{
      const start=state.values.length>1?state.getThumbPercent(0):0,end=state.getThumbPercent(state.values.length-1)
      return <><div className="owned-slider__selection" aria-hidden="true" style={{'--slider-selection-start':`${start*100}%`,'--slider-selection-size':`${(end-start)*100}%`} as CSSProperties}/>{state.values.map((_,i)=><SliderThumb key={i} index={i} aria-label={state.values.length>1?`${label} ${i+1}`:label} />)}</>
    }}</SliderTrack>
  </Slider>
}
export type DSProgressBarProps = Omit<ComponentProps<typeof ProgressBar>, 'children' | 'className'> & { label: string }
export function DSProgressBar({ label, ...props }: DSProgressBarProps) {
  return <ProgressBar {...props} data-indeterminate={props.isIndeterminate || undefined} className="owned-progress">
    {({percentage,valueText}) => <>
      <Label>{label}</Label>
      <span>{props.isIndeterminate ? (props.valueLabel ?? '进行中') : valueText}</span>
      <div className="owned-progress__track"><div style={percentage === undefined ? undefined : {width:`${percentage}%`}} /></div>
    </>}
  </ProgressBar>
}
export type DSMeterProps = Omit<ComponentProps<typeof Meter>, 'children' | 'className'> & { label: string; appearance?:'bar'|'circle' }
export function DSMeter({ label, appearance='bar', ...props }: DSMeterProps) {
  const min=props.minValue??0,max=props.maxValue??100,value=props.value??0
  if(!Number.isFinite(value)||!Number.isFinite(min)||!Number.isFinite(max)||max<=min)return <div className="owned-progress" data-unavailable><span>{label}</span><span role="status">暂无有效读数</span></div>
  return <Meter {...props} className={`owned-progress${appearance==='circle'?' owned-meter--circle':''}`}>{({percentage,valueText})=><>
    <Label>{label}</Label>
    {appearance==='circle'?<div className="owned-meter__circle"><svg viewBox="0 0 40 40" aria-hidden="true"><circle className="owned-meter__circle-track" cx="20" cy="20" r="16" pathLength="100"/><circle className="owned-meter__circle-fill" cx="20" cy="20" r="16" pathLength="100" strokeDasharray={`${percentage} 100`} transform="rotate(-90 20 20)"/></svg><span>{valueText}</span></div>
      :<><span>{valueText}</span><div className="owned-progress__track"><div style={{width:`${percentage}%`}} /></div></>}
  </>}</Meter>
}
