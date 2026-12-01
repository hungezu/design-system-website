import { useState } from "react"
import { ProjectTheme, DSComment, DSTextArea, DSButton } from "@design-workspace/catalog-acceptance"
import "@design-workspace/catalog-acceptance/style.css"

export default function Example() {
  const [editing,setEditing] = useState(false)
  const [reply,setReply] = useState("")
  const [saved,setSaved] = useState<string[]>([])
  return (
    <ProjectTheme>
      <><DSComment author={"设计负责人"} date={"11 月 25 日"} onReply={()=>setEditing(true)} replies={(true||saved.length>0)&&<><DSComment author="项目成员">已核对公开组件示例。</DSComment>{saved.map((text,index)=><DSComment key={index} author="我">{text}</DSComment>)}</>}>请核对本次版本的交互状态。</DSComment>{editing&&<form onSubmit={event=>{event.preventDefault();if(reply.trim()){setSaved(current=>[...current,reply.trim()]);setReply("");setEditing(false)}}}><DSTextArea label="回复内容" value={reply} onChange={setReply}/><DSButton type="submit" disabled={!reply.trim()}>提交回复</DSButton><DSButton onClick={()=>setEditing(false)}>取消</DSButton></form>}</>
    </ProjectTheme>
  )
}
