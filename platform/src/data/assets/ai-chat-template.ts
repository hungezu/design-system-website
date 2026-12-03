import type { PageTemplateAsset } from '../../types/design-system'
import { AI_WORKSPACE_LAYOUT_RULES } from '../../services/ai-workspace-contract'

export const aiChatTemplate: PageTemplateAsset = {
  id: 'template-ai-chat',
  name: 'AI 对话',
  type: 'template',
  schemaVersion: 'page-template/1',
  templateVersion: '1.0.0',
  status: 'review',
  platforms: ['web'],
  intent: '发起或继续一个会话，阅读助手回复并处理生成中断。',
  description: '新建或继续会话，体验流式回复、停止生成与失败重试。',
  semantic: '按稳定会话组织多轮问答，在同一工作区查看历史、阅读回复和继续输入。',
  patternIds: [],
  requiredComponents: [
    'button',
    'chat-list-view',
    'chat-conversation',
    'chat-message',
    'prompt-input',
    'prompt-suggestion',
    'chat-message-actions',
  ],
  slots: [
    { id: 'history', label: '新建与历史会话', required: true, accepts: ['button', 'chat-list-view'] },
    { id: 'transcript', label: '当前会话记录', required: true, accepts: ['chat-conversation', 'chat-message', 'prompt-suggestion', 'chat-message-actions'] },
    { id: 'composer', label: '消息输入与停止', required: true, accepts: ['prompt-input'] },
  ],
  dataContract: [
    { id: 'threads', type: 'AIChatThread[]', required: true, description: '每个会话有稳定 ID 和显示标题，当前会话按 ID 选中。' },
    { id: 'messages', type: 'ConversationMessage[]', required: true, description: '宿主按会话存储消息 ID、角色、正文和回复状态；重试定位原回复。' },
    { id: 'draft', type: 'string', required: true, description: '宿主按会话保存尚未发送的文本草稿。' },
  ],
  actions: [
    { id: 'new-thread', label: '新建会话', intent: 'navigation', handler: '进入空对话并准备输入' },
    { id: 'select-thread', label: '切换历史会话', intent: 'navigation', handler: '按稳定 ID 读取历史与输入草稿' },
    { id: 'send', label: '发送消息', intent: 'primary', handler: '保存用户消息并启动当前回复' },
    { id: 'stop', label: '停止生成', intent: 'secondary', handler: '取消当前回复并保留已显示内容' },
    { id: 'retry', label: '重试回复', intent: 'secondary', handler: '对原问题更新同一条助手回复' },
    { id: 'copy', label: '复制回复', intent: 'secondary', handler: '复制回复文本并按实际结果反馈' },
  ],
  necessaryStates: ['等待提问', '历史会话', '生成中', '回复完成', '已停止', '回复失败与重试'],
  responsiveRules: [
    '较宽容器中并排显示历史和对话，消息区独立滚动。',
    '容器小于 40rem 时，会话区放在对话上方，消息记录与输入仍相邻。',
  ],
  accessibility: [
    '输入、发送、停止、回复重试和会话选择均提供清晰名称和键盘焦点。',
    '中文输入法组字期间保留 Enter 的组字行为，Shift+Enter 换行。',
    '使用消息日志和可访问反馈表达生成与失败状态，阅读历史时保持滚动位置。',
  ],
  rules: [
    ...AI_WORKSPACE_LAYOUT_RULES,
    '新建会话或打开历史，输入并发送问题，阅读助手回复后继续追问。选择建议问题会填入草稿，用户可以修改后再发送。',
    '空文本时禁用发送。Enter 发送，Shift+Enter 换行，中文输入法组字期间保留 Enter 的组字行为。每次发送创建一条用户消息和一条助手回复，等待和分段生成期间提供「停止生成」。',
    '停止生成后保留已显示的内容。新建或切换会话时中止原会话正在生成的回复，保留已有消息和草稿。宿主应忽略已取消请求的迟到事件。',
    '在原回复处说明失败原因，并提供重试。重试从原问题重新生成，在原位置更新回复，避免重复添加用户消息。复制操作按剪贴板实际结果反馈。',
    '位于消息末尾附近时跟随新增内容。向上阅读历史时保持位置，提供「回到最新消息」。',
    '使用匹配项目版本批准的 DSChatListView、DSChatConversation、DSChatMessage、DSPromptInput、DSPromptSuggestion、DSChatMessageActions 和 DSButton。宿主负责存储会话和消息、检查权限、发起模型请求、处理流式事件、取消、错误和重试。页面组件接收数据和回调。',
    '布局合同：宽容器分为会话历史与当前对话两列；容器小于 40rem 时历史区排在对话区上方。消息区独立滚动，输入保持在当前对话区底部。',
    '运行演示/basic 从空会话开始。选择建议问题或输入文本并发送，体验本地模拟的分段回复、停止和继续提问。也可从会话列表打开已有记录。',
    '运行演示/long 从较长的历史会话开始。向上查阅后可回到最新消息。',
    '运行演示/error 从一轮已失败的会话开始。点击重试，在原回复处完成该轮对话。',
    '会话、草稿和回复保存在当前页面实例内，刷新后重新加载示例数据。回复由本地模拟生成。',
    '布局参考：[beUI Chat App](https://beui.dev/components/agents/chat-app) 的会话列表、消息区和输入区组合；[beUI Message Scroller](https://beui.dev/components/agents/message-scroller) 的跟随最新消息和保留阅读位置。',
  ],
  tokens: ['surface-primary', 'surface-canvas', 'text-primary', 'border-default', 'spacing-16'],
  variants: [],
  states: [],
  projectOverrides: [],
  tags: ['AI 交互', '对话', '聊天', '流式回复', '会话历史', 'chat', 'agent'],
  example: 'TemplateExample templateId="template-ai-chat" variant="basic"',
}

export function supportsAIChat(componentIds: readonly string[]) {
  return aiChatTemplate.requiredComponents.every(id => componentIds.includes(id))
}
