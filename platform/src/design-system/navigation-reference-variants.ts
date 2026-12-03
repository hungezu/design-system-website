/** Pure metadata: safe for website, generated docs and Node archive tooling. */
export const NAVIGATION_REFERENCE_VARIANTS: Record<string, { id: string; label: string }[]> = {
  menu: [{ id: 'resource-actions', label: '分组、快捷键与子操作' }],
  'preview-trigger': [{ id: 'resource-preview', label: '资料链接与交互预览' }],
  'page-container': [{ id: 'narrow-form', label: '窄表单' }, { id: 'wide-table', label: '宽表格' }],
  'command-palette': [{ id: 'local-document', label: '查找与修改本地资料' }],
}
