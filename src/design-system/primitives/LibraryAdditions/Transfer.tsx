import {Fragment,useId, useRef, useState} from 'react'
import {ListBox, ListBoxItem} from 'react-aria-components'
import {Check} from 'lucide-react'
import {DSButton} from '../Button'
import {DSInput} from '../TextField'
import './Transfer.css'
export interface DSTransferItem {id:string; label:string; disabled?:boolean}
export interface DSTransferProps {
  label:string; items:DSTransferItem[]; targetKeys?:string[]; defaultTargetKeys?:string[]
  onChange?:(targetKeys:string[],direction:'left'|'right',movedKeys:string[])=>void
  selectedKeys?:string[]; defaultSelectedKeys?:string[]; onSelectionChange?:(keys:string[])=>void
  titles?:[string,string]; disabled?:boolean; searchable?:boolean; emptyText?:string
}
export function DSTransfer({label,items,targetKeys,defaultTargetKeys=[],onChange,selectedKeys,defaultSelectedKeys=[],onSelectionChange,titles=['可选项目','已选项目'],disabled=false,searchable=true,emptyText='暂无项目'}:DSTransferProps){
  const [local,setLocal]=useState(defaultTargetKeys),[selection,setSelection]=useState(defaultSelectedKeys),[queries,setQueries]=useState(['','']),[message,setMessage]=useState('')
  const current=targetKeys??local, selected=selectedKeys??selection, id=useId()
  const lists=useRef<(HTMLDivElement|null)[]>([])
  const choose=(keys:string[])=>{if(disabled)return;if(selectedKeys===undefined)setSelection(keys);onSelectionChange?.(keys)}
  const isRight=(key:string)=>current.includes(key)
  const visible=(side:number)=>items.filter(item=>isRight(item.id)===(side===1)&&item.label.toLocaleLowerCase().includes(queries[side].trim().toLocaleLowerCase()))
  const movable=(side:number)=>visible(side).filter(item=>selected.includes(item.id)&&!item.disabled).map(item=>item.id)
  const move=(side:number)=>{if(disabled)return;const keys=movable(side);if(!keys.length)return;const next=side===0?[...new Set([...current,...keys])]:current.filter(key=>!keys.includes(key));if(targetKeys===undefined)setLocal(next);onChange?.(next,side===0?'right':'left',keys);choose(selected.filter(key=>!keys.includes(key)));setMessage(`已请求将${keys.length}项${side===0?'移入':'移出'}${titles[1]}`);requestAnimationFrame(()=>lists.current[1-side]?.focus())}
  return <div className="owned-transfer-shell"><section className="owned-transfer" aria-label={label} aria-disabled={disabled||undefined}>
    {[0,1].map(side=><Fragment key={side}><div className="owned-transfer__pane" data-side={side}>
      <header><strong id={`${id}-${side}`}>{titles[side]}</strong><span>{items.filter(item=>isRight(item.id)===(side===1)).length} 项</span></header>
      {searchable&&<DSInput label={`搜索${titles[side]}`} value={queries[side]} onChange={value=>setQueries(previous=>previous.map((query,index)=>index===side?value:query))} disabled={disabled} clearable/>}
      <ListBox ref={element=>{lists.current[side]=element}} aria-labelledby={`${id}-${side}`} className="owned-transfer__list" selectionMode="multiple" selectionBehavior="toggle" selectedKeys={selected.filter(key=>isRight(key)===(side===1))} disabledKeys={items.filter(item=>disabled||item.disabled).map(item=>item.id)} onSelectionChange={keys=>choose([...selected.filter(key=>isRight(key)!==(side===1)),...(keys==='all'?visible(side).filter(item=>!item.disabled).map(item=>item.id):[...keys].map(String))])} renderEmptyState={()=>emptyText}>
        {visible(side).map(item=><ListBoxItem id={item.id} key={item.id} textValue={item.label} className="owned-transfer__item">{({isSelected})=><><Check size={14} aria-hidden="true" style={{visibility:isSelected?'visible':'hidden'}}/><span>{item.label}</span></>}</ListBoxItem>)}
      </ListBox>
    </div>{side===0&&<div className="owned-transfer__actions"><DSButton disabled={disabled||!movable(0).length} onClick={()=>move(0)}>移入{titles[1]}</DSButton><DSButton variant="secondary" disabled={disabled||!movable(1).length} onClick={()=>move(1)}>移出{titles[1]}</DSButton></div>}</Fragment>)}
    <span role="status" className="owned-transfer__status">{message}</span>
  </section></div>
}
