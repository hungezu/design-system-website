export const AI_WORKSPACE_RULE_MARKER = 'AI 工作区布局：'
export const AI_WORKSPACE_INPUT_LAYOUT = 'inline' as const
export const AI_WORKSPACE_LAYOUT_RULES = [
  'AI 工作区布局：按工作区真实顶部到视口底部的剩余高度分配空间，计入宿主页头、工具区及实际项目边距；不用固定大最小高度把输入推到首屏外。',
  'AI 工作区布局：会话和消息容器允许收缩（min-height:0），消息区独立滚动；输入与辅助说明不收缩，固定在当前对话工作区底部。',
  'AI 工作区布局：输入使用 inline 布局，长输入在自身内部限高滚动，发送和停止保持同排且首屏可达；使用已有组件属性，不另造输入控件。',
  'AI 工作区布局：空态从标题和说明开始显示，建议问题放在消息空态内，不自动滚到底部。真实消息仅在接近底部时跟随，阅读历史时保留位置并提供回到最新消息。',
  'AI 工作区布局：宿主已有项目导航时，业务演练不再嵌套项目标题和场景侧栏。完整项目外框仅在明确需要的独立应用或外框预览中呈现。',
] as const

export { fitAIWorkspaceToViewport } from './ai-workspace-measurement'
