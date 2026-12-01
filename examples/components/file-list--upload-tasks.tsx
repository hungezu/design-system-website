import { useState } from "react"
import { ProjectTheme, DSFileList, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [files,setFiles] = useState<import("react").ComponentProps<typeof DSFileList>["files"]>([{"id":"rules","name":"资料核验规则.pdf","size":8192,"status":"uploading","progress":32},{"id":"tokens","name":"项目设计变量.json","size":1024,"status":"error","error":"连接中断，请重试。"}])
  return (
    <ProjectTheme>
      <div style={{display:"grid",gap:"var(--spacing-12,12px)",minWidth:0}}><DSFileList files={files} onRemove={id=>setFiles(current=>current.filter(file=>file.id!==id))} onRetry={id=>setFiles(current=>current.map(file=>file.id===id?{...file,status:"uploading",progress:0,error:undefined}:file))}/><div style={{display:"flex",flexWrap:"wrap",gap:"var(--spacing-8,8px)"}}><DSButton size="sm" disabled={!files.some(file=>file.status==="uploading")} onClick={()=>setFiles(current=>current.map(file=>{if(file.status!=="uploading")return file;const progress=Math.min(100,(file.progress??0)+34);return {...file,progress,status:progress===100?"success":"uploading"}}))}>推进演示上传</DSButton><DSButton size="sm" disabled={!files.some(file=>file.status==="uploading")} onClick={()=>setFiles(current=>current.map(file=>file.status==="uploading"?{...file,status:"error",error:"演示连接中断，可重试。"}:file))}>模拟上传失败</DSButton></div><small>本地合成任务；真实进度与重试由使用方上传服务提供。</small></div>
    </ProjectTheme>
  )
}
