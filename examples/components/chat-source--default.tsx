import { ProjectTheme, DSChatSource } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const model = {"done":false,"message":"","removed":false}
  return (
    <ProjectTheme>
      <div>{<DSChatSource collapsible={false} sources={[{"id":"s1","title":"组件使用规范","href":"/components","description":"本地组件目录与使用说明。"},{"id":"s2","title":"设计基础","href":"/assets","description":"本地变量与颜色基础。"}]}></DSChatSource>}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}
