import { createContext, useContext, useMemo, type CSSProperties, type ReactNode, type ComponentProps } from 'react'
import { feedbackContrastVariables } from './feedback-contrast'
import { Popover, Tooltip } from 'react-aria-components'
import { PreviewContext, PreviewOwnerContext } from './preview-context'
const PlatformLayerContext=createContext(false)
/** Explicit per-instance overrides travel through React portals; no root mutation. */
export function PreviewScope({vars,children,inspectionId}:{vars:CSSProperties;children:ReactNode;inspectionId?:string}) {
 const parentPlatform=useContext(PlatformLayerContext)
 const platformLayer=inspectionId==='platform-ui'||(Object.keys(vars).length===0&&parentPlatform)
 const parent=useContext(PreviewContext)
 const parentOwner=useContext(PreviewOwnerContext)
 const owner=inspectionId??parentOwner
 const merged=useMemo(()=>{
   const scoped={...parent,...vars}
   return {...scoped,...feedbackContrastVariables(scoped)}
 },[parent,vars])
 return <PlatformLayerContext.Provider value={platformLayer}><PreviewContext.Provider value={merged}><PreviewOwnerContext.Provider value={owner}><div style={{fontFamily:'var(--preview-font-family, var(--bds-font, inherit))',fontSize:'var(--preview-body-size, inherit)',color:'var(--text-primary, inherit)',...merged}} data-preview-owner={owner}>{children}</div></PreviewOwnerContext.Provider></PreviewContext.Provider></PlatformLayerContext.Provider>
}
export function ScopedPopover({style,...props}:ComponentProps<typeof Popover>) {
 const platformLayer=useContext(PlatformLayerContext)
 const vars=useContext(PreviewContext)
 const owner=useContext(PreviewOwnerContext)
 return <Popover data-platform-layer={platformLayer?'true':undefined} data-preview-owner={owner} {...props} style={state=>({...vars,...(typeof style==='function'?style(state):style)})}/>
}
export function ScopedTooltip({style,...props}:ComponentProps<typeof Tooltip>) {
 const platformLayer=useContext(PlatformLayerContext)
 const vars=useContext(PreviewContext)
 const owner=useContext(PreviewOwnerContext)
 return <Tooltip data-platform-layer={platformLayer?'true':undefined} data-preview-owner={owner} {...props} style={state=>({...vars,...(typeof style==='function'?style(state):style)})}/>
}
