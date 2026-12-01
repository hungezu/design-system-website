import { useState } from "react"
import { ProjectTheme, DSChatListView } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"done":false,"message":"","removed":false,"thread":"one"})
  return (
    <ProjectTheme>
      <DSChatListView compact={false} items={[]} selectedId={model.thread} onSelect={(value) => setModel(current => ({...current,"thread":value}))}></DSChatListView>
    </ProjectTheme>
  )
}
