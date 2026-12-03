import {templateChoices} from '../../src/services/template-selection'
export const frozenTool = {
  name: 'resolve_resource_list',
  description: 'Read a named project’s bundled frozen Query List contract. Optionally include its rules, approved API details and theme tokens.',
  annotations: { readOnlyHint: true, openWorldHint: false },
  inputSchema: {
    type: 'object', required: ['project'], additionalProperties: false,
    properties: {
      project: { type: 'string', minLength: 1 },
      version: { type: 'string', minLength: 1 },
      include: { type: 'array', items: { enum: ['rules', 'components', 'tokens'] } },
    },
  },
}
export const draftTool = {
  name: 'resolve_draft_resource_list',
  description: 'Read a project’s currently saved draft. Before selecting a scene, the default response exposes scene.planningGuidance and scene.availableScenes without installing any Skill. Supply a page and optional variant to resolve that project’s saved list layout; omit the page to discover available layouts and existing projectLayout.pageBindings. Use only when the saved draft was requested.',
  annotations: { readOnlyHint: true, openWorldHint: true },
  inputSchema: {
    type: 'object', required: ['project'], additionalProperties: false,
    properties: {
      project: { type: 'string', minLength: 1, maxLength: 120 },
      page: { type: 'string', minLength: 1, maxLength: 120, description: 'A saved page ID or name in this project.' },
      variant: { type: 'string', minLength: 1, maxLength: 120, description: 'A saved layout variant ID or name on the selected page.' },
      checksum: { type: 'string', pattern: '^sha256:[a-f0-9]{64}$', description: 'When provided by the project scene handoff, require this exact saved draft contract.' },
      include: frozenTool.inputSchema.properties.include,
    },
  },
}
export const sceneTool = {
  name: 'resolve_scene_handoff',
  description: 'Read the exact saved draft or frozen contract for a supported admitted scene. Optional pageId selects a saved project page binding. Includes source manifests or explicit full source; never substitutes current source for an older frozen version. Requires a project-scoped scene handoff credential.',
  annotations: { readOnlyHint: true, openWorldHint: true },
  inputSchema: {
    type: 'object', required: ['project', 'scene', 'version'], additionalProperties: false,
    properties: {
      project: draftTool.inputSchema.properties.project,
      pageId: {type:'string',pattern:'^[a-z0-9]+(?:-[a-z0-9]+)*$',description:'Explicit saved page binding; unmapped or conflicting pages are rejected.'},
      structure:{enum:[...new Set(templateChoices.flatMap(scene=>scene.structures.map(option=>option.value)))],description:'Optional shared-scene geometry, independent of functional variant/state. A pageId reads its saved geometry and cannot combine this override.'},
      layoutSource: {enum:['manifest','full'],default:'manifest',description:'Manifest contains file hashes and bytes; request full explicitly for programmatic source export.'},
      scene: { enum: ['template-list', 'template-detail', 'template-form', 'template-tree', 'template-dashboard', 'template-ai-chat','template-kanban','template-calendar'] },
      version: { type: 'string', minLength: 1, maxLength: 80 },
      variant: { enum: ['basic', 'advanced', 'bulk', 'grouped-header', 'related', 'grouped','wide-reading','narrow-input','conversation-document','filter-results-reader','document-reader','centered','conversation','table','cards'], default: 'basic',description:'Use a layout declared by the selected scene. Saved list table/cards require matching pageId.' },
      state: { enum: ['ready', 'empty', 'no-results', 'loading', 'error', 'readonly', 'permission', 'invalid'], default: 'ready' },
      checksum: { type: 'string', pattern: '^sha256:[a-f0-9]{64}$' },
    },
  },
}
export const tools = [frozenTool, draftTool, sceneTool]
