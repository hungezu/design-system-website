import {useEffect,useRef,useState,type CSSProperties} from 'react'
import { DSRadio, type DSRadioProps } from '../Forms'
import './TaskEditing.css'
export interface DSSegmentedProps extends Omit<DSRadioProps, 'appearance' | 'orientation' | 'required' | 'loading'> {}
type Indicator={x:number;y:number;width:number;height:number}
/** A connected single-choice input, not a tab panel or multi-toggle. */
export function DSSegmented(props: DSSegmentedProps) {
 const root=useRef<HTMLDivElement>(null)
 const [indicator,setIndicator]=useState<Indicator|null>(null)
 useEffect(()=>{
  const rail=root.current?.querySelector<HTMLElement>('.owned-choice-options')
  if(!rail)return
  let active=true
  const measure=()=>{
   if(!active)return
   const selected=rail.querySelector<HTMLElement>('.owned-choice-option[data-selected]')
   if(!selected||selected.hasAttribute('data-disabled')){setIndicator(null);return}
   const item=selected.getBoundingClientRect(),outer=rail.getBoundingClientRect()
   if(!item.width||!item.height){setIndicator(null);return}
   const next={x:item.left-outer.left-rail.clientLeft+rail.scrollLeft,y:item.top-outer.top-rail.clientTop+rail.scrollTop,width:item.width,height:item.height}
   setIndicator(previous=>previous&&Object.keys(next).every(key=>previous[key as keyof Indicator]===next[key as keyof Indicator])?previous:next)
  }
  measure()
  const resize=typeof ResizeObserver==='undefined'?null:new ResizeObserver(measure)
  resize?.observe(rail);rail.querySelectorAll('.owned-choice-option').forEach(item=>resize?.observe(item))
  const mutation=new MutationObserver(measure)
  mutation.observe(rail,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['data-selected','data-disabled']})
  window.addEventListener('resize',measure);rail.addEventListener('scroll',measure)
  document.fonts?.ready.then(()=>{if(active)measure()})
  return()=>{active=false;resize?.disconnect();mutation.disconnect();window.removeEventListener('resize',measure);rail.removeEventListener('scroll',measure)}
 },[props.options,props.size])
 const style=indicator?{'--segmented-x':`${indicator.x}px`,'--segmented-y':`${indicator.y}px`,'--segmented-width':`${indicator.width}px`,'--segmented-height':`${indicator.height}px`} as CSSProperties:undefined
 return <div ref={root} className="owned-segmented" data-indicator={!!indicator||undefined} style={style}><DSRadio {...props} appearance="button-filled" orientation="horizontal" /></div>
}
