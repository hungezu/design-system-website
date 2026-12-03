import {useId,useRef,useState} from 'react'
import {Autocomplete, Button, Group, Input, Label, ListBox, ListBoxItem, SearchField, Select, SelectValue, Tag, TagGroup, TagList, Text, FieldError, useFilter} from 'react-aria-components'
import {ChevronDown, Search, X} from 'lucide-react'
import {ScopedPopover} from '../../theme/PreviewScope'
import {OptionContent} from '../Select/OptionContent'
import {DSLoading} from '../Feedback'
import type {FieldAppearance} from '../FieldAppearance'
import '../Select/Select.css'
import './MultiSelect.css'

export interface DSMultiSelectOption {value:string; label:string; disabled?:boolean}
export interface DSMultiSelectProps {
  label:string; options:DSMultiSelectOption[]; value?:string[]; defaultValue?:string[]; onChange?:(value:string[])=>void
  placeholder?:string; description?:string; errorMessage?:string; invalid?:boolean; required?:boolean
  disabled?:boolean; readOnly?:boolean; loading?:boolean; searchable?:boolean; name?:string
  size?:'sm'|'md'|'lg'; appearance?:FieldAppearance
}

/** Known-list multiple selection. TokenField remains the separate free-text/token editor. */
export function DSMultiSelect({label, options, value, defaultValue, onChange, placeholder='请选择', description, errorMessage, invalid, required, disabled, readOnly, loading, searchable=true, name, size='md', appearance='outline'}:DSMultiSelectProps) {
  const trigger=useRef<HTMLDivElement>(null)
  const openButton=useRef<HTMLButtonElement>(null)
  const openLabel=useId()
  const [open,setOpen]=useState(false)
  const {contains}=useFilter({sensitivity:'base'})
  return <Select<DSMultiSelectOption,'multiple'> className={`owned-multi-select owned-select ds-select--${size}`} selectionMode="multiple"
    value={value} defaultValue={defaultValue} onChange={next=>{if(!readOnly&&!disabled&&!loading)onChange?.(next.map(String))}}
    name={name} isDisabled={disabled||loading} isRequired={required} isInvalid={invalid} isOpen={open&&!readOnly&&!disabled&&!loading} onOpenChange={next=>setOpen(next&&!readOnly&&!disabled&&!loading)}
    aria-busy={loading||undefined} data-field-appearance={appearance} data-readonly={readOnly||undefined} allowsEmptyCollection>
    <Label>{label}</Label>
    <Group ref={trigger} className="owned-multi-select__control ds-select__trigger" aria-label={label}>
      <SelectValue<DSMultiSelectOption> className="owned-multi-select__value">
        {({selectedItems,state})=><TagGroup aria-label={`已选${label}`} className="owned-multi-select__tags"
          onRemove={readOnly||disabled||loading?undefined:keys=>{if(Array.isArray(state.value))state.setValue(state.value.filter(key=>!keys.has(key)||options.some(option=>option.value===key&&option.disabled)))}}>
          <TagList items={selectedItems.filter((item):item is DSMultiSelectOption=>item!=null)} dependencies={[readOnly,disabled,loading]} renderEmptyState={()=><span className="owned-multi-select__placeholder">{placeholder}</span>}>
            {item=><Tag id={item.value} textValue={item.label} isDisabled={item.disabled} className="owned-multi-select__tag">
              {item.label}{!readOnly&&!disabled&&!loading&&!item.disabled&&<Button slot="remove" aria-label="移除"><X size={12} aria-hidden="true"/></Button>}
            </Tag>}
          </TagList>
        </TagGroup>}
      </SelectValue>
      <Button ref={openButton} className="owned-multi-select__open" aria-labelledby={openLabel} aria-readonly={readOnly||undefined}>
        <span id={openLabel} className="owned-visually-hidden">选择{label}</span>
        <ChevronDown size={14} className="owned-select__chevron" aria-hidden="true"/>
      </Button>
    </Group>
    {loading&&<DSLoading size="sm" label="正在读取选项"/>}
    {description&&<Text slot="description" className="owned-multi-select__help">{description}</Text>}
    <FieldError className="owned-select__error">{errorMessage}</FieldError>
    <ScopedPopover triggerRef={openButton} placement="bottom end" className="owned-select__popover owned-multi-select__popover"
      style={()=>({width:trigger.current?.getBoundingClientRect().width})}>
      <div onKeyDownCapture={event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();setOpen(false);requestAnimationFrame(()=>openButton.current?.focus())}}}>
      <Autocomplete filter={searchable?contains:undefined}>
        {searchable&&<SearchField aria-label={`搜索${label}`} autoFocus className="owned-multi-select__search">
          <Search size={14} aria-hidden="true"/><Input placeholder="搜索选项"/><Button aria-label="清除搜索"><X size={14} aria-hidden="true"/></Button>
        </SearchField>}
        <ListBox items={options} aria-label={label} className="owned-select__listbox" renderEmptyState={()=><span className="owned-multi-select__empty">暂无匹配选项</span>}>
          {item=><ListBoxItem id={item.value} textValue={item.label} isDisabled={item.disabled} className="owned-select__option"><OptionContent>{item.label}</OptionContent></ListBoxItem>}
        </ListBox>
      </Autocomplete>
      </div>
    </ScopedPopover>
  </Select>
}
