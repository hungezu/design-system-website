/** Optional project material roles, persisted in the existing project-layout revision. */
export interface ProjectAppearance {
 canvas:string; frameBackground:string; frameBorder:string; frameRadius:number; framePadding:number;
 workspaceBackground:string; workspaceRadius:number; topGap:number;
 revision:string; sourceSha256:string;
}
export function parseProjectAppearance(value:unknown):ProjectAppearance {
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('项目外框材料格式无效。')
 const v=value as Record<string,unknown>
 for(const key of ['canvas','frameBorder','workspaceBackground'])if(typeof v[key]!=='string'||!/^#[0-9a-f]{6}$/i.test(v[key] as string))throw Error('项目材料颜色须为六位HEX。')
 if(typeof v.frameBackground!=='string'||!/^rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*(?:0(?:\.\d+)?|1(?:\.0+)?)\s*\)$/.test(v.frameBackground))throw Error('玻璃背景须为有效白色alpha，不能降低容器透明度。')
 for(const key of ['frameRadius','framePadding','workspaceRadius','topGap'])if(!Number.isInteger(v[key])||Number(v[key])<0||Number(v[key])>48)throw Error('项目材料尺寸须为0–48px整数。')
 if(typeof v.revision!=='string'||!v.revision.trim()||typeof v.sourceSha256!=='string'||!/^sha256:[a-f0-9]{64}$/.test(v.sourceSha256))throw Error('缺少项目材料来源版本。')
 return Object.fromEntries(['canvas','frameBackground','frameBorder','frameRadius','framePadding','workspaceBackground','workspaceRadius','topGap','revision','sourceSha256'].map(key=>[key,v[key]])) as unknown as ProjectAppearance
}
