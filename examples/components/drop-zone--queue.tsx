import { useState } from "react"
import { ProjectTheme, DSDropZone, DSFileList, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [files,setFiles] = useState<import("react").ComponentProps<typeof DSFileList>["files"]>([])
  const [error,setError] = useState("")
  const add = (selected:File[]) => {const invalid=selected.find(file=>file.size>1048576||!(/\.(txt|json)$/i.test(file.name)));if(invalid){setError("文件 "+invalid.name+" 仅支持1 MB以内的TXT或JSON。");return}setError("");setFiles(current=>[...current,...selected.map((file,index)=>({id:String(current.length+index)+"-"+file.name,name:file.name,size:file.size,status:"pending" as const}))])}
  return (
    <ProjectTheme>
      <div style={{display:"grid",gap:"var(--spacing-12,12px)",minWidth:0}}><DSDropZone label="导入资料" description="支持TXT/JSON，单文件不超过1 MB；选择后进入本地待处理队列。" accept=".txt,.json" maxBytes={1048576} onFiles={add}/>{error&&<p role="alert">{error}</p>}<DSFileList files={files} onRemove={id=>setFiles(current=>current.filter(file=>file.id!==id))} onRetry={id=>setFiles(current=>current.map(file=>file.id===id?{...file,status:"pending",error:undefined,progress:undefined}:file))}/><div style={{display:"flex",flexWrap:"wrap",gap:"var(--spacing-8,8px)"}}><DSButton size="sm" disabled={!files.some(file=>file.status==="pending"||file.status==="uploading")} onClick={()=>setFiles(current=>current.map(file=>file.status==="pending"?{...file,status:"uploading",progress:0}:file.status==="uploading"?{...file,progress:100,status:"success"}:file))}>推进本地处理</DSButton><DSButton size="sm" disabled={!files.some(file=>file.status==="uploading")} onClick={()=>setFiles(current=>current.map(file=>file.status==="uploading"?{...file,status:"error",error:"演示处理中断，可重试。"}:file))}>模拟处理失败</DSButton></div></div>
    </ProjectTheme>
  )
}
