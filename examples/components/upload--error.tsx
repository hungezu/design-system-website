import { useState } from "react"
import { ProjectTheme, DSUpload } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
const [files, setFiles] = useState("")
  return (
    <ProjectTheme>
      <><DSUpload label={"文件"} loading={false} multiple={false} disabled={false} error={"文件格式不支持，请重新选择"} onFiles={files => setFiles(files.map(file => file.name).join("、"))} />{files && <p role="status">已选择 {files}</p>}</>
    </ProjectTheme>
  )
}
