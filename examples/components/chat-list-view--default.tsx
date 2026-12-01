import { useState } from "react"
import { ProjectTheme, DSChatListView } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"done":false,"message":"","removed":false,"thread":"one"})
  return (
    <ProjectTheme>
      <DSChatListView compact={false} items={[{"id":"one","title":"项目规范整理","preview":"整理组件状态与使用规则","time":"今天","unread":2,"disabled":false},{"id":"two","title":"页面交互检查","preview":"检查筛选、分页和错误恢复","time":"昨天","disabled":false},{"id":"three","title":"交付文档讨论","preview":"补充设计 MD 与接入示例","time":"周一","disabled":false}]} selectedId={model.thread} onSelect={(value) => setModel(current => ({...current,"thread":value}))}></DSChatListView>
    </ProjectTheme>
  )
}
