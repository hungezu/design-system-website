import { useState } from "react"
import { ProjectTheme, DSUpload } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
const [files, setFiles] = useState("")
  return (
    <ProjectTheme>
      <><DSUpload label={"文件"} loading={false} multiple={false} disabled={false} maxBytes={1024} onFiles={files => setFiles(files.map(file => file.name).join("、"))} /><p>每个文件不超过 1 KB；校验失败后可重新选择。</p>{files && <p role="status">已选择 {files}</p>}</>
    </ProjectTheme>
  )
}
