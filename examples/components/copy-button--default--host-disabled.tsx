import { ProjectTheme, DSCopyButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSCopyButton text="npm install @design-workspace/example" label="复制安装命令" disabled />
    </ProjectTheme>
  )
}
