import type {CSSProperties,ReactNode} from 'react'
import type {PageLayoutOverrides} from '../services/project-page-layout'
import './scene-layout-geometry.css'
export function SceneLayoutGeometry({overrides,children,paddingTarget='geometry'}:{overrides?:PageLayoutOverrides;children:ReactNode;paddingTarget?:'geometry'|'business'}){
 const style:CSSProperties={
  ...(overrides?.contentMaxWidth!==undefined?{maxInlineSize:overrides.contentMaxWidth}:{}),
  ...(overrides?.pagePadding!==undefined?(paddingTarget==='business'?{'--scene-business-padding':overrides.pagePadding+'px'}:{padding:overrides.pagePadding}):{}),
  ...(overrides?.sideWidth!==undefined?{'--scene-side-width':overrides.sideWidth+'px'}:{}),
  ...(overrides?.readerWidth!==undefined?{'--page-reader-width':overrides.readerWidth+'px'}:{}),
  ...(overrides?.splitGap!==undefined?{'--scene-column-gap':overrides.splitGap+'px','--page-split-gap':overrides.splitGap+'px'}:{}),
  ...(overrides?.mainRatio!==undefined?{'--scene-main-ratio':overrides.mainRatio+'fr','--scene-aside-ratio':(100-overrides.mainRatio)+'fr'}:{}),
 } as CSSProperties
 return <div className="scene-layout-geometry" data-structure={overrides?.structure} data-padding-target={paddingTarget} style={style}>{children}</div>
}
