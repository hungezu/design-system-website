import { useState } from "react"
import { ProjectTheme, DSNavigationTree } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"route":"#tokens","navigated":false})
  return (
    <ProjectTheme>
      <div>{<DSNavigationTree label={"规范导航"} items={[{"id":"foundations","label":"基础规范","href":"#foundations","children":[{"id":"visual","label":"视觉基础","href":"#visual","children":[{"id":"tokens","label":"Token","href":"#tokens"}]}]},{"id":"components","label":"组件","href":"#components"}]} selectedRoute={model.route} onNavigate={(value) => setModel(current => ({...current,"navigated":true,"route":value}))}></DSNavigationTree>}{(model.navigated ? <p role={"status"}>{model.route}</p> : null)}</div>
    </ProjectTheme>
  )
}
