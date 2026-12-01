import { ProjectTheme, DSChainOfThought } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const model = {"done":false,"message":"","removed":false}
  return (
    <ProjectTheme>
      <div>{<DSChainOfThought title={"任务处理记录（示例）"} streaming={false} defaultExpanded={true} steps={[{"id":"read","title":"读取输入","description":"已接收需求摘要与页面范围。","status":"success"},{"id":"check","title":"检查组件约定","description":"核对组件状态、布局与变量。","status":"success","children":[{"id":"tokens","title":"变量映射","description":"检查正文、操作和反馈的语义变量。","status":"success"},{"id":"states","title":"交互状态","description":"检查加载、空数据与恢复入口。","status":"success"}]}]}></DSChainOfThought>}{null}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}
