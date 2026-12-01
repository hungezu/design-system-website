import { useState } from "react"
import { ProjectTheme, DSChatSource } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"done":false,"message":"","removed":false})
  return (
    <ProjectTheme>
      <div>{<DSChatSource collapsible={false} sources={[{"id":"doc","title":"设计说明.pdf","type":"document","description":"已选择的本地文档（示例）","onOpen":() => setModel(current => ({...current,"message":"示例文档预览，不读取实际文件。"}))}]}></DSChatSource>}{<p role={"status"}>{model.message}</p>}</div>
    </ProjectTheme>
  )
}
