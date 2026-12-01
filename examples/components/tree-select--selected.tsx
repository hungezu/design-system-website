import { useState } from "react"
import { ProjectTheme, DSTreeSelect } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"selection":["policy"] as string[]})
  return (
    <ProjectTheme>
      <div style={{"inlineSize":"100%","maxInlineSize":360}}>{<DSTreeSelect label={"资源分类"} items={[{"id":"data","label":"数据资源","children":[{"id":"policy","label":"政策资料"},{"id":"reports","label":"年度报告"},{"id":"archived","label":"归档资料","disabled":true}]},{"id":"apps","label":"业务应用"}]} value={model.selection} onChange={(value) => setModel(current => ({...current,"selection":value}))} multiple={false} disabled={false} invalid={false} errorMessage={"请选择资源分类"} defaultExpandedKeys={["data"]}></DSTreeSelect>}</div>
    </ProjectTheme>
  )
}
