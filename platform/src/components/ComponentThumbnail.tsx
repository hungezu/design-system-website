import { componentThumbnailAssets } from '../data/component-thumbnail-assets'
import componentThumbnailFamilies from '../data/component-thumbnail-families.json'

export type ComponentThumbnailFamily = keyof typeof componentThumbnailAssets

// This presentation map never determines approval, props or runtime capability.
export const componentThumbnailMap: Readonly<Record<string, ComponentThumbnailFamily>> = Object.fromEntries(Object.entries(componentThumbnailFamilies).flatMap(([family,ids])=>ids.map(id=>[id,family])))

export function ThumbnailImage({family,className='',assetId=family,kind='family',priority=false}:{family:string;className?:string;assetId?:string;kind?:'component'|'family';priority?:boolean}) {
  const asset=assetId?componentThumbnailAssets[assetId]:undefined
  return <span className={`component-thumbnail ${className}`} aria-hidden="true" data-thumbnail-family={family} data-thumbnail-asset={assetId} data-thumbnail-kind={kind}>
    {asset?<img src={asset.src} alt="" width={asset.width} height={asset.height} loading={priority?'eager':'lazy'} fetchPriority={priority?'high':undefined} decoding="async"/>:<span className="component-thumbnail-unavailable">示意图未提供</span>}
  </span>
}
export function ComponentThumbnail({id}:{id:string}) { const exact=Boolean(componentThumbnailAssets[id]);return <ThumbnailImage family={componentThumbnailMap[id]} assetId={exact?id:componentThumbnailMap[id]} kind={exact?'component':'family'}/> }
