import { ProjectTheme, DSField } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSField label={"名称"} required={false}>{props => <input {...props} disabled={false} placeholder={"请输入名称"} required={false} />}</DSField>
    </ProjectTheme>
  )
}
