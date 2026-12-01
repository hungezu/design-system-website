import { ProjectTheme, DSNavigationTree } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const model = {"route":"#color","navigated":false}
  return (
    <ProjectTheme>
      <div>{<DSNavigationTree label={"规范导航"} items={[{"id":"foundations","label":"基础规范","href":"#foundations","children":[{"id":"color","label":"颜色","href":"#color","disabled":true},{"id":"typography","label":"字体","href":"#typography","disabled":true}],"disabled":true},{"id":"components","label":"组件","href":"#components","children":[{"id":"inputs","label":"输入类","href":"#inputs","disabled":true},{"id":"collections","label":"集合类","href":"#collections","disabled":true}],"disabled":true}]} selectedRoute={model.route}></DSNavigationTree>}{(model.navigated ? <p role={"status"}>{model.route}</p> : null)}</div>
    </ProjectTheme>
  )
}
