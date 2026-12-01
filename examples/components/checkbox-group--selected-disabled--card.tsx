import { ProjectTheme, DSCheckboxGroup } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSCheckboxGroup
        appearance="card"
        size="md"
        disabled
        label="权限"
        options={[{"value":"design","label":"设计","description":"维护设计规范与组件。"},{"value":"develop","label":"开发","description":"在项目中实现和集成组件。"},{"value":"review","label":"审核","disabled":true,"description":"当前不可分配此职责。"}]}
        orientation="horizontal"
        defaultValue={["design","develop"]}
      />
    </ProjectTheme>
  )
}
