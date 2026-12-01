import { useState } from "react"
import { ProjectTheme, DSChatMessage } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"done":false,"message":"","removed":false})
  return (
    <ProjectTheme>
      <div>{<DSChatMessage role={"assistant"} name={"设计助手"} content={"## 设计检查建议\n\n先确认 **信息层级**，再核对间距和状态。\n\n- 保留统一的组件语义\n- 检查键盘操作与错误恢复\n\n使用 `spacing-16` 组织相关内容。\n\n```tsx\n<DSButton variant=\"primary\">保存</DSButton>\n```"} status={"ready"} error={"示例请求中断，已有内容保留。"} onRetry={() => setModel(current => ({...current,"done":true,"message":"本地演示已完成。"}))} sources={[{"id":"s1","title":"组件使用规范","href":"/components","description":"本地组件目录与使用说明。"},{"id":"s2","title":"设计基础","href":"/assets","description":"本地变量与颜色基础。"}]}></DSChatMessage>}{null}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}
