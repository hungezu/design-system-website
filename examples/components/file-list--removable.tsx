import { useState } from "react"
import { ProjectTheme, DSFileList, DSEmpty } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [files,setFiles] = useState([{"id":"a","name":"说明.txt","size":256},{"id":"b","name":"变量.json","size":1024}])
  const [result,setResult] = useState("")
  return (
    <ProjectTheme>
      <>{files.length?<DSFileList files={files} disabled={false} onRemove={fileId=>{setFiles(current=>current.filter(file=>file.id!==fileId));setResult("已移除 "+(files.find(file=>file.id===fileId)?.name??fileId))}}/>:<DSEmpty title="文件已全部移除" description="刷新页面可恢复示例文件。"/>}{result&&<p role="status">{result}</p>}</>
    </ProjectTheme>
  )
}
