import {useId, useRef, useState} from 'react'
import {Button, Dialog, DialogTrigger, Tree, TreeItem, TreeItemContent} from 'react-aria-components'
import {Check, ChevronDown, ChevronRight} from 'lucide-react'
import {ScopedPopover} from '../../theme/PreviewScope'
import {DSButton} from '../Button'
import './TreeSelect.css'

export interface DSTreeSelectNode {id:string; label:string; disabled?:boolean; children?:DSTreeSelectNode[]}
export interface DSTreeSelectProps {
  label:string; items:DSTreeSelectNode[]; value?:string[]; defaultValue?:string[]; onChange?:(value:string[])=>void
  multiple?:boolean; disabled?:boolean; readOnly?:boolean; invalid?:boolean; errorMessage?:string; description?:string
  placeholder?:string; clearable?:boolean; name?:string; defaultExpandedKeys?:string[]
}
/** Independent node selection: selecting a parent never silently selects its descendants. */
export function DSTreeSelect({label,items,value,defaultValue=[],onChange,multiple=false,disabled=false,readOnly=false,invalid=false,errorMessage,description,placeholder='请选择',clearable=true,name,defaultExpandedKeys=[]}:DSTreeSelectProps) {
  const [local,setLocal]=useState(defaultValue),[open,setOpen]=useState(false)
  const current=value??local, id=useId(), trigger=useRef<HTMLButtonElement>(null)
  const labels=new Map<string,string>(); const disabledKeys:string[]=[]
  function visit(nodes:DSTreeSelectNode[],ancestorDisabled=false){nodes.forEach(node=>{labels.set(node.id,node.label);if(ancestorDisabled||node.disabled)disabledKeys.push(node.id);visit(node.children??[],ancestorDisabled||node.disabled)})}visit(items)
  const change=(next:string[])=>{if(disabled||readOnly)return;if(value===undefined)setLocal(next);onChange?.(next)}
  function node(item:DSTreeSelectNode):React.ReactElement{return <TreeItem key={item.id} id={item.id} textValue={item.label} className="owned-tree-select__item"><TreeItemContent>{({hasChildItems,isExpanded,isSelected})=><div className="owned-tree-select__row">{hasChildItems?<Button slot="chevron" className="owned-tree-select__expand" aria-label={`${isExpanded?'收起':'展开'}${item.label}`}><ChevronRight size={14} aria-hidden="true" style={{transform:isExpanded?'rotate(90deg)':undefined}}/></Button>:<span className="owned-tree-select__spacer"/>}<span className="owned-tree-select__label">{item.label}</span><Check size={14} aria-hidden="true" className="owned-tree-select__check" style={{visibility:isSelected?'visible':'hidden'}}/></div>}</TreeItemContent>{item.children?.map(node)}</TreeItem>}
  return <div className="owned-tree-select" data-invalid={invalid||undefined}>
    <span id={`${id}-label`}>{label}</span>
    <DialogTrigger isOpen={open&&!disabled&&!readOnly} onOpenChange={setOpen}>
      <Button ref={trigger} isDisabled={disabled} className="owned-tree-select__trigger" aria-labelledby={`${id}-label ${id}-value`} aria-describedby={description||invalid?`${id}-help`:undefined} aria-invalid={invalid||undefined} aria-readonly={readOnly||undefined}>
        <span id={`${id}-value`}>{current.length?current.map(key=>labels.get(key)??key).join('、'):placeholder}</span><ChevronDown size={14} aria-hidden="true"/>
      </Button>
      <ScopedPopover className="owned-tree-select__popover" placement="bottom start"><Dialog aria-label={label} className="owned-tree-select__dialog"><div onKeyDownCapture={event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();setOpen(false)}}}><Tree autoFocus="first" aria-label={label} className="owned-tree-select__tree" selectionMode={multiple?'multiple':'single'} selectionBehavior="toggle" disabledKeys={disabledKeys} defaultExpandedKeys={defaultExpandedKeys} selectedKeys={current} onSelectionChange={keys=>{const next=keys==='all'?[...labels.keys()].filter(key=>!disabledKeys.includes(key)):[...keys].map(String);change(next);if(!multiple)setOpen(false)}} renderEmptyState={()=>'暂无选项'}>{items.map(node)}</Tree></div></Dialog></ScopedPopover>
    </DialogTrigger>
    {clearable&&current.length>0&&!disabled&&!readOnly&&<DSButton variant="tertiary" size="sm" onClick={()=>{change([]);trigger.current?.focus()}} aria-label={`清空${label}`}>清空</DSButton>}
    {(description||invalid)&&<span id={`${id}-help`} className="owned-tree-select__help">{invalid?errorMessage??'请选择有效选项':description}</span>}
    {name&&current.map(key=><input type="hidden" key={key} name={name} value={key} disabled={disabled}/>)}
  </div>
}
