export interface SceneLayoutSource {
  schema: 'scene-layout-source/1'
  sceneId: string
  pageLayoutId?: string
  pageRoles?: import('./page-layout-roles').PageLayoutRoles
  variants: string[]
  entry: { path: string; exportName: string; props: Record<string, string | boolean>; themeVariablesProp: 'themeVariables' }
  files: Array<{ path: string; content: string; sha256: string }>
  imports: { runtimeSpecifier: '@scene-runtime'; runtimeStyles: '@scene-runtime/style.css'; runtimeExports: string[] }
  dependencies: Record<string, string>
  fixtureBoundary: { mode: 'local-demo'|'business-host-provided'; sources: string[]; replace: string[]; permissions: string }
  sha256: string
}
