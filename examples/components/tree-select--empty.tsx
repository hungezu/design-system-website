import { useState } from "react"
import { ProjectTheme, DSTreeSelect } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"selection":[] as string[]})
  return (
    <ProjectTheme>
      <div style={{"inlineSize":"100%","maxInlineSize":360}}>{<DSTreeSelect label={"资源分类"} items={[]} value={model.selection} onChange={(value) => setModel(current => ({...current,"selection":value}))} multiple={false} disabled={false} invalid={false} errorMessage={"请选择资源分类"} defaultExpandedKeys={["data"]}></DSTreeSelect>}</div>
    </ProjectTheme>
  )
}
