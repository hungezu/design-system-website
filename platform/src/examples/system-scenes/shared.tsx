import {useEffect,useRef,type ComponentProps} from 'react'
import {DSResult} from '../../design-system/primitives/TaskPresentation'

/** Moves focus to the replacement task result, never to a removed submit button. */
export function FocusResult(props:ComponentProps<typeof DSResult>){
 const ref=useRef<HTMLDivElement>(null)
 useEffect(()=>{const heading=ref.current?.querySelector<HTMLElement>('h2');if(heading){heading.tabIndex=-1;heading.focus()}},[props.title])
 return <div ref={ref}><DSResult {...props}/></div>
}
