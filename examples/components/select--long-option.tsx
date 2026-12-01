import { ProjectTheme, DSSelect } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSSelect
        label="职责"
        placeholder="请选择"
        options={[{"value":"design","label":"设计：跨部门资源协作与发布审批流程中的长选项名称"},{"value":"develop","label":"开发：跨部门资源协作与发布审批流程中的长选项名称"},{"value":"review","label":"审核：跨部门资源协作与发布审批流程中的长选项名称"}]}
        defaultValue="design"
      />
    </ProjectTheme>
  )
}
