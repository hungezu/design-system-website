import type {TaskSnippet} from './task-component-code'
/** Mirrors ScrollExample's public components and actual scroll target, without gallery CSS. */
export function scrollExampleSnippet(id:string,variant:string):TaskSnippet|undefined{
 if(!['affix','anchor','back-top','sticky-tool'].includes(id))return
 const anchor=id==='anchor',actions=id==='sticky-tool'&&variant==='actions'
 const component=({'affix':'DSAffix','anchor':'DSAnchor','back-top':'DSBackTop','sticky-tool':'DSStickyTool'} as Record<string,string>)[id]
 const state='  const scroll = useRef<HTMLDivElement>(null)\n  const prefix = useId()\n'+(anchor?'  const [current, setCurrent] = useState('+(variant==='current'?1:0)+')\n':'')+(actions?'  const [message, setMessage] = useState("")\n':'')+
  '  const items = ["项目概述", "设计资源", "复核记录"].map((label, n) => ({id: prefix + n, label}))\n'+
  '  const sections = items.map((item, n) => <section key={item.id} id={item.id} style={{minHeight:88}}><h3>{item.label}</h3><p>{["查看本次设计工作涉及的范围。", "检查所用组件及主题规则。", "对照验收结果和待办事项。"][n]}</p></section>)\n'
 const top=anchor?'<DSAnchor label="页面目录" items={items} currentId={items[current].id} onNavigate={id => setCurrent(items.findIndex(item => item.id === id))} />\n        ':''
 const affix=id==='affix'?'<DSAffix offset={'+(variant==='container'?8:0)+'}><div style={{background:"var(--surface-primary)"}}>项目工作记录</div></DSAffix>':''
 const sticky=id==='sticky-tool'?'<div style={{paddingBlockStart:"var(--spacing-8)"}}><DSStickyTool label="文档工具" actions={[{id:"top",label:"回到首节",onPress:()=>scroll.current?.scrollTo({top:0})}'+(actions?',{id:"save",label:"标记已读",onPress:()=>setMessage("已标记为已读")}':'')+']} /></div>':''
 const back=id==='back-top'?'<DSBackTop containerRef={scroll} threshold={'+(variant==='container'?32:0)+'} />':''
 return {component,imports:'import {useRef, useId} from "react"\n',state,jsx:'<div style={{maxWidth:560,width:"100%"}}>\n        '+top+'<div ref={scroll} tabIndex={0} role="region" aria-label="可滚动的项目说明" style={{overflow:"auto",maxHeight:154,padding:"var(--spacing-8)"}}>\n          '+affix+'{sections}\n        </div>\n        '+sticky+back+(actions?'{message && <p role="status">{message}</p>}':'')+'\n      </div>'}
}
