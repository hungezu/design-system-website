import { useCallback, useContext, useEffect, useRef, useState, type ComponentProps } from 'react'
import { Time, toTime, today, getLocalTimeZone, toCalendarDateTime, type CalendarDateTime, type ZonedDateTime } from '@internationalized/date'
import { TimeField, TimeFieldStateContext, DateInput, DateSegment, Label, Group, Button, DialogTrigger, Dialog, Heading, ListBox, ListBoxItem, Text, FieldError } from 'react-aria-components'
import { ScopedPopover } from '../../theme/PreviewScope'
import { Clock } from 'reicon-react'
import { DSButton } from '../Button'
import '../AdvancedFields/Fields.css'
import './DateTime.css'

export type DSTimePickerProps = Omit<ComponentProps<typeof TimeField>, 'children' | 'className'> & { label: string; description?: string; errorMessage?: string }
type ClockDate = CalendarDateTime | ZonedDateTime
type TimeValue = NonNullable<DSTimePickerProps['value']>
const pad = (n: number) => String(n).padStart(2, '0')
const clock = (value: TimeValue) => 'day' in value ? toTime(value) : value

function PanelControl({ label, minValue, maxValue, placeholderValue }: Pick<DSTimePickerProps, 'label' | 'minValue' | 'maxValue' | 'placeholderValue'>) {
  const state = useContext(TimeFieldStateContext)!
  const seed = useCallback((): ClockDate => {
    const value = state.value ?? placeholderValue ?? minValue ?? new Time()
    return 'hour' in value && 'day' in value ? value : 'day' in value ? toCalendarDateTime(value) : toCalendarDateTime(today(getLocalTimeZone()), value)
  }, [state.value, placeholderValue, minValue])
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(seed)
  const committedKey = state.value?.toString() ?? 'empty'
  const previousCommitted = useRef(committedKey)
  useEffect(() => {
    // A new external value supersedes an open pending selection; equal-value
    // parent rerenders must not discard a user's unfinished panel edits.
    if (previousCommitted.current !== committedKey) {
      previousCommitted.current = committedKey
      if (open) setDraft(seed())
    }
  }, [committedKey, open, seed])
  const fields: Array<'hour' | 'minute' | 'second'> = state.granularity === 'hour' ? ['hour'] : state.granularity === 'second' ? ['hour', 'minute', 'second'] : ['hour', 'minute']
  const valid = (value: TimeValue) => (!minValue || clock(value).compare(clock(minValue)) >= 0) && (!maxValue || clock(value).compare(clock(maxValue)) <= 0)
  const disabled = state.isDisabled || state.isReadOnly
  const column = (field: 'hour' | 'minute' | 'second') => {
    const title = field === 'hour' ? '时' : field === 'minute' ? '分' : '秒'
    const options = Array.from({ length: field === 'hour' ? 24 : 60 }, (_, n) => {
      const start = draft.set({ [field]: n, ...(field === 'hour' ? { minute: 0, second: 0, millisecond: 0 } : field === 'minute' ? { second: 0, millisecond: 0 } : { millisecond: 0 }) })
      const end = start.set(field === 'hour' ? { minute: 59, second: 59, millisecond: 999 } : field === 'minute' ? { second: 59, millisecond: 999 } : { millisecond: 999 })
      return { id: String(n), label: pad(n), disabled: !!minValue && clock(end).compare(clock(minValue)) < 0 || !!maxValue && clock(start).compare(clock(maxValue)) > 0 }
    })
    return <div className="owned-time-column" key={field}><span aria-hidden="true">{title}</span><ListBox aria-label={`${label}${title}`} className="owned-time-options" selectionMode="single" disallowEmptySelection selectedKeys={[String(draft[field])]} disabledKeys={options.filter(item => item.disabled).map(item => item.id)} items={options} onSelectionChange={keys => { if (keys !== 'all') { const key = [...keys][0]; if (key !== undefined) setDraft(value => value.set({ [field]: Number(key) })) } }}>
      {item => <ListBoxItem id={item.id} textValue={item.label} className="owned-time-option" ref={node => { if (node && Number(item.id) === draft[field]) node.scrollIntoView?.({ block: 'nearest' }) }}>{item.label}</ListBoxItem>}
    </ListBox></div>
  }
  return <DialogTrigger isOpen={open && !disabled} onOpenChange={next => { if (next) setDraft(seed()); setOpen(next) }}>
    <Group className="owned-control-row owned-date-picker__control"><DateInput className="owned-date-input">{segment => <DateSegment segment={segment}/>}</DateInput><Button aria-label={`选择${label}`} isDisabled={disabled}><Clock size={16} weight="Outline" strokeWidth={1.5} aria-hidden="true"/></Button></Group>
    <ScopedPopover className="owned-select__popover owned-time-popover" offset={8} containerPadding={16}>
      <Dialog aria-label={`选择${label}`} className="owned-time-dialog"><Heading slot="title">选择{label}</Heading><p className="owned-time-format">24 小时制{fields.includes('second') ? ' · 含秒' : ''}</p>
        <div className="owned-time-columns">{fields.map(column)}</div>
        <div className="owned-time-footer"><DSButton variant="secondary" onClick={() => setOpen(false)}>取消</DSButton><DSButton variant="primary" disabled={!valid(draft)} onClick={() => { if (!disabled && valid(draft)) { state.setValue(draft); setOpen(false) } }}>确定</DSButton></div>
      </Dialog>
    </ScopedPopover>
  </DialogTrigger>
}

/** A time field and an explicit pending-value panel share React Aria's original state and validation. */
export function DSTimePicker({ label, description, errorMessage, ...props }: DSTimePickerProps) {
  return <TimeField {...props} className="owned-time-picker owned-date-picker owned-field-stack"><Label className="owned-field-label">{label}</Label><PanelControl label={label} minValue={props.minValue} maxValue={props.maxValue} placeholderValue={props.placeholderValue}/>{description && <Text slot="description" className="owned-field-description">{description}</Text>}<FieldError className="owned-field-error">{errorMessage}</FieldError></TimeField>
}
