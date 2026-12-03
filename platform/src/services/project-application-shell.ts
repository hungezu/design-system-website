import type {ProjectLayoutDraft, ProjectShell} from './project-layout'
export interface ProjectNavigationSource {
 kind:'project-navigation/1'
 referenceSha256:string
 referenceRevision:number
}

/** Captured per project/version; never infer historical appearance from a current project id. */
export interface CapturedProjectShell {
 schema: 'project-application-shell/1'
 projectId: string
 version: string
 revision: string
 sourceSha256: string
 geometry: ProjectShell
 appearance: {canvas:string;frameBackground:string;frameBorder:string;frameRadius:number;framePadding:number;workspaceBackground:string;workspaceRadius:number;topGap:number}
 fontStatus: 'approved-project-theme'
 navigation?:ProjectNavigationSource|null
}

/** Resolve only saved same-project data. Missing appearance remains absent in old versions. */
export function captureProjectShell(projectId:string,version:string,layout?:ProjectLayoutDraft,sceneId?:string,pageId?:string,navigation:ProjectNavigationSource|null=null):CapturedProjectShell|undefined {
 if(!layout?.layouts.appearance)return undefined
 const {revision,sourceSha256,...appearance}=layout.layouts.appearance
 return {schema:'project-application-shell/1',projectId,version,revision,sourceSha256,geometry:{...layout.layouts.shell,...layout.layouts.pages.find(p=>p.id===sceneId)?.shell,...layout.layouts.pages.find(p=>p.id===pageId)?.shell},appearance,fontStatus:'approved-project-theme',navigation}
}
