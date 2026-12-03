/** Public JSX contracts. Each entry needs only its named component from the approved package. */
export const CONTROL_USAGE: Record<string, string> = {
  input: '<DSInput label="项目名称" placeholder="请输入项目名称" appearance="outline" />',
  textarea: '<DSTextArea label="项目说明" placeholder="请输入项目说明" appearance="outline" />',
  select: '<DSSelect label="职责" appearance="outline" options={[{value:"design", label:"设计"}]} />',
  'combo-box': '<DSComboBox label="搜索职责" appearance="outline" options={[{id:"design", label:"设计"}]} />',
  autocomplete: '<DSAutocomplete label="搜索职责" appearance="outline" options={[{id:"design", label:"设计"}]} />',
  tag: '<DSTag label="设计" tone="neutral">设计</DSTag>',
  badge: '<DSBadge tone="info">信息</DSBadge>',
  message: '<DSMessage title="操作说明" tone="info">系统将在保存后应用当前配置。</DSMessage>',
  alert: '<DSAlert title="操作说明" tone="info">确认当前配置后继续。</DSAlert>',
  notification: '<DSNotification title="资料可用" tone="info">请核对版本后取用。</DSNotification>',
  card: '<DSCard title="资源信息">组件与规范的集合。</DSCard>',
  surface: '<DSSurface>内容表面</DSSurface>',
}
