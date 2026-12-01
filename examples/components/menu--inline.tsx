import { useState } from "react"
import { ProjectTheme, DSMenu, DSIcon } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"selected":"overview"})
  return (
    <ProjectTheme>
      <div style={{"display":"grid","gridTemplateColumns":"minmax(180px,240px) minmax(0,1fr)","gap":"var(--spacing-16)","minWidth":0}}>{<DSMenu label={"项目导航示例"} mode={"vertical"} items={[{"id":"overview","label":"项目概览","icon":<DSIcon name={"home"} size={"sm"} decorative={true}></DSIcon>},{"id":"resources","label":"资源管理","icon":<DSIcon name={"menu"} size={"sm"} decorative={true}></DSIcon>,"children":[{"id":"components","label":"组件资源","icon":<DSIcon name={"menu"} size={"sm"} decorative={true}></DSIcon>},{"id":"templates","label":"页面模板","icon":<DSIcon name={"file"} size={"sm"} decorative={true}></DSIcon>}]},{"id":"project","label":"项目管理","icon":<DSIcon name={"settings"} size={"sm"} decorative={true}></DSIcon>,"children":[{"id":"members","label":"成员管理","icon":<DSIcon name={"users"} size={"sm"} decorative={true}></DSIcon>},{"id":"settings","label":"项目设置","icon":<DSIcon name={"settings"} size={"sm"} decorative={true}></DSIcon>},{"id":"audit","label":"审核记录","icon":<DSIcon name={"lock"} size={"sm"} decorative={true}></DSIcon>,"disabled":true}]}]} value={model.selected} onAction={(value) => setModel(current => ({...current,"selected":value}))} disabled={false} defaultOpenKeys={["resources"]} accordion={false} collapsible={false} defaultCollapsed={false}></DSMenu>}{<section aria-label={"导航内容"} aria-live={"polite"}>{<h3>{(({"overview":"项目概览","components":"组件资源","templates":"页面模板","members":"成员管理","settings":"项目设置","audit":"审核记录"} as Record<string, string>)[model.selected] ?? "项目概览")}</h3>}{<p>{(({"overview":"查看项目资源与最近更新。","components":"统一查阅按钮、表单、表格等基础组件。","templates":"取用已组合的业务页面与完整流程。","members":"查看团队成员与项目访问范围。","settings":"管理项目的基本信息与主题配置。","audit":"查看发布前的设计检查记录。"} as Record<string, string>)[model.selected] ?? "查看项目资源与最近更新。")}</p>}</section>}</div>
    </ProjectTheme>
  )
}
