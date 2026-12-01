import { ProjectTheme, DSChainOfThought } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const model = {"done":false,"message":"","removed":false}
  return (
    <ProjectTheme>
      <div>{<DSChainOfThought title={"部分步骤未完成"} streaming={false} defaultExpanded={true} steps={[{"id":"read","title":"读取输入","description":"已接收需求摘要与页面范围。","status":"success"},{"id":"check","title":"检查组件约定","description":"示例数据读取失败，请补充输入。","status":"error"}]}></DSChainOfThought>}{null}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}
