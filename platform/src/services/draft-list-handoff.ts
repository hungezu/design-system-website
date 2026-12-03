import type { DraftResourceList } from '../../server/draft-resource-list'
import { projectReferenceMarkdown } from './project-design-reference'

export function prepareDraftListHandoff(data: DraftResourceList) {
  const { source, scene, theme, requiredComponents, approvedComponents, componentApi } = data
  const layout = scene.layout
  if (!layout || !theme || !componentApi || !scene.rules || source.layoutRevision === undefined) {
    throw new Error('服务没有返回完整的已保存列表资料，请重新读取。')
  }
  const args = {
    project: source.project.id,
    page: layout.page.id,
    variant: layout.variant.id,
    checksum: source.checksum,
    include: ['rules', 'components', 'tokens'],
  }
  const call = { name: 'resolve_draft_resource_list', arguments: args }
  const fence = '```'
  const markdown = [
    '# 项目列表 · AI 资料',
    '',
    `- 项目 ID：${source.project.id}`,
    '- 版本：已保存草稿（draft）',
    `- 主题修订：${source.themeRevision}`,
    `- 布局修订：${source.layoutRevision}`,
    `- 场景：${scene.id} / ${scene.version}`,
    `- 页面与变体：${layout.page.id} / ${layout.variant.id}`,
    `- 资料校验值：${source.checksum}`,
    `- 参考运行时：${source.runtimeBuildId}`,
    '',
    '## 调用与核对',
    '',
    '在已连接本项目草稿的 AI 宿主中调用以下只读工具。资料有变更时，从项目场景页重新准备。',
    '',
    fence + 'json',
    JSON.stringify(call, null, 2),
    fence,
    '',
    '资料范围为列表参考，不代表整页看板或原项目全部页面。覆盖范围与缺项见 coverage。',
    '## 同一份列表契约',
    '',
    '按此布局、所需组件及状态构建列表。预览使用演示数据，业务接口和权限由接入工程提供。',
    '草稿资料用于生成和核对，组件包交付以所选冻结版本的交付记录为准。',
    '',
    fence + 'json',
    JSON.stringify({ source, scene, requiredComponents, approvedComponents, componentApi, theme, tokens: theme.tokens, coverage: data.coverage, projectLayout: data.projectLayout,
      ...(data.projectReference ? { projectReference: data.projectReference } : {}) }, null, 2),
    fence,
    '', projectReferenceMarkdown(data.projectReference),
  ].join('\n')
  return { markdown, call, layout, tokens: theme.tokens }
}
