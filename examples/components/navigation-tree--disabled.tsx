import { useState } from "react"
import { ProjectTheme, DSNavigationTree } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [model,setModel] = useState({"route":"#color","navigated":false})
  return (
    <ProjectTheme>
      <div>{<DSNavigationTree label={"规范导航"} items={[{"id":"foundations","label":"基础规范","href":"#foundations","children":[{"id":"color","label":"颜色","href":"#color"},{"id":"typography","label":"字体","href":"#typography"}]},{"id":"components","label":"组件","href":"#components","children":[{"id":"inputs","label":"输入类","href":"#inputs"},{"id":"collections","label":"集合类","href":"#collections"}],"disabled":true}]} selectedRoute={model.route} onNavigate={(value) => setModel(current => ({...current,"navigated":true,"route":value}))}></DSNavigationTree>}{(model.navigated ? <p role={"status"}>{model.route}</p> : null)}</div>
    </ProjectTheme>
  )
}
