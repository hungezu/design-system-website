import { ProjectTheme, DSFileList } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  return (
    <ProjectTheme>
      <DSFileList files={[{"id":"a","name":"说明.txt","size":256},{"id":"b","name":"变量.json","size":1024}]} disabled={false}/>
    </ProjectTheme>
  )
}
