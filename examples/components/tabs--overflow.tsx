import { ProjectTheme, DSTabs } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSTabs label={"项目设置示例"} disabled={false} orientation={"horizontal"} appearance={"underline"} fullWidth={false} items={[{"id":"0","label":"基本信息","disabled":false,"content":<section aria-label={"基本信息"}>{<h3>{"基本信息"}</h3>}{<p>{"配置项目名称、说明与所属团队。"}</p>}</section>},{"id":"1","label":"成员权限","disabled":false,"content":<section aria-label={"成员权限"}>{<h3>{"成员权限"}</h3>}{<p>{"查看团队成员与项目访问范围。"}</p>}</section>},{"id":"2","label":"主题配置","disabled":false,"content":<section aria-label={"主题配置"}>{<h3>{"主题配置"}</h3>}{<p>{"查看与管理主题配置。"}</p>}</section>},{"id":"3","label":"组件资源","disabled":false,"content":<section aria-label={"组件资源"}>{<h3>{"组件资源"}</h3>}{<p>{"查看与管理组件资源。"}</p>}</section>},{"id":"4","label":"页面模板","disabled":false,"content":<section aria-label={"页面模板"}>{<h3>{"页面模板"}</h3>}{<p>{"查看与管理页面模板。"}</p>}</section>},{"id":"5","label":"发布记录","disabled":false,"content":<section aria-label={"发布记录"}>{<h3>{"发布记录"}</h3>}{<p>{"查看与管理发布记录。"}</p>}</section>},{"id":"6","label":"审核记录","disabled":false,"content":<section aria-label={"审核记录"}>{<h3>{"审核记录"}</h3>}{<p>{"查看与管理审核记录。"}</p>}</section>},{"id":"7","label":"使用统计","disabled":false,"content":<section aria-label={"使用统计"}>{<h3>{"使用统计"}</h3>}{<p>{"查看与管理使用统计。"}</p>}</section>}]}></DSTabs>
    </ProjectTheme>
  )
}
