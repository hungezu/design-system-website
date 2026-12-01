import { ProjectTheme, DSTabs, DSIcon } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSTabs label={"项目设置示例"} disabled={false} orientation={"horizontal"} appearance={"underline"} fullWidth={false} items={[{"id":"0","label":"基本信息","disabled":false,"icon":<DSIcon name={"settings"} size={"sm"} decorative={true}></DSIcon>,"content":<section aria-label={"基本信息"}>{<h3>{"基本信息"}</h3>}{<p>{"配置项目名称、说明与所属团队。"}</p>}</section>},{"id":"1","label":"成员权限","disabled":false,"icon":<DSIcon name={"users"} size={"sm"} decorative={true}></DSIcon>,"badge":8,"content":<section aria-label={"成员权限"}>{<h3>{"成员权限"}</h3>}{<p>{"查看团队成员与项目访问范围。"}</p>}</section>},{"id":"2","label":"通知设置","disabled":false,"icon":<DSIcon name={"notification"} size={"sm"} decorative={true}></DSIcon>,"content":<section aria-label={"通知设置"}>{<h3>{"通知设置"}</h3>}{<p>{"查看与管理通知设置。"}</p>}</section>}]}></DSTabs>
    </ProjectTheme>
  )
}
