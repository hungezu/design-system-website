import { useState } from "react"
import { ProjectTheme, DSDropZone } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
const [files, setFiles] = useState("")
  return (
    <ProjectTheme>
      <><DSDropZone label={"拖入单个文件"} disabled={false} onFiles={files => setFiles(files.map(file => file.name).join("、"))} />{files && <p role="status">已选择 {files}</p>}</>
    </ProjectTheme>
  )
}
