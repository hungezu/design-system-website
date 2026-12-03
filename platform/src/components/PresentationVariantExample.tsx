import {createElement,useId,useState,useRef,useLayoutEffect,type ComponentType} from 'react'
import * as DS from '../runtime'
import {presentationVariantCase,PRESENTATION_IMAGE,type PresentationVariantCase} from '../design-system/presentation-variant-data'
export function PresentationVariantExample({componentId,variant='default',disabled=false}:{componentId:string;variant?:string;disabled?:boolean}) {
 const model=presentationVariantCase(componentId,variant,disabled)
 return model?<PresentationCase key={componentId+variant+disabled} model={model}/>:null
}
function PresentationCase({model:c}:{model:PresentationVariantCase}) {
 const id=useId(),[result,setResult]=useState(''),[editing,setEditing]=useState(false),[reply,setReply]=useState(''),[saved,setSaved]=useState<string[]>([]),[recovered,setRecovered]=useState(false),[files,setFiles]=useState(()=>[...((c.props.files as typeof import('../design-system/presentation-variant-data').PRESENTATION_FILES|undefined)??[])])
 const [items,setItems]=useState(()=>[...((c.props.items as {id:string;label:string}[]|undefined)??[])]),[slide,setSlide]=useState(1),[open,setOpen]=useState(false),[done,setDone]=useState(false)
 if(c.kind==='skeleton-card')return <div role="status" aria-label="资源卡片加载中" style={{width:280,maxWidth:'100%',display:'grid',gap:'var(--spacing-12,12px)'}}>{(c.props.layout as {width:string;height:number}[]).map((style,index)=><DS.DSSkeleton key={index} aria-hidden="true" style={style}/>)}</div>
 if(c.kind==='token')return <TokenCase model={c}/>
 if(c.kind==='icons')return <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(88px,1fr))',gap:'var(--spacing-12,12px)'}}>{(c.props.items as string[][]).map(([name,label])=><span key={name} style={{display:'inline-flex',alignItems:'center',gap:'var(--spacing-4,4px)'}}><DS.DSIcon name={name} size={c.props.size as 'sm'|'md'|'lg'} label={label}/><small>{label}</small></span>)}</div>
 if(c.kind==='swiper')return <DS.DSSwiper label={String(c.props.label)} slides={(c.props.slides as {id:string;label:string}[]).map(item=>({...item,content:<strong>{item.label}</strong>}))} index={c.variant==='controlled'?slide:undefined} onIndexChange={setSlide}/>
 if(c.kind==='toast')return <><DS.DSButton disabled={c.disabled} onClick={()=>setOpen(true)}>显示通知</DS.DSButton><DS.DSToast open={open} onOpenChange={setOpen} tone={c.props.tone as 'info'|'success'|'error'} duration={Number(c.props.duration)} message={String(c.props.message)}/></>
 if(c.kind==='empty')return done?<><DS.DSCard title="示例资源">已创建一条本地示例。</DS.DSCard><DS.DSButton variant="secondary" disabled={c.disabled} onClick={()=>setDone(false)}>重置为空状态</DS.DSButton></>:<DS.DSEmpty title={String(c.props.title)} description={String(c.props.description)} action={<DS.DSButton disabled={c.disabled} onClick={()=>setDone(true)}>新增资源</DS.DSButton>}/>
 if(c.kind==='tag-group')return <div><DS.DSTagGroup label={String(c.props.label)} items={items} onRemove={c.variant==='removable'&&!c.disabled?ids=>{setItems(current=>current.filter(item=>!ids.includes(item.id)));setResult('已移除标签')}:undefined}/>{items.length<(c.props.items as unknown[]).length&&<DS.DSButton variant="secondary" disabled={c.disabled} onClick={()=>{setItems(c.props.items as {id:string;label:string}[]);setResult('')}}>恢复标签</DS.DSButton>}{result&&<p role="status">{result}</p>}</div>
 if(c.kind==='close')return <><DS.DSCloseButton disabled={c.disabled} onPress={()=>setResult('已关闭')}/><p role="status">{result}</p></>
 if(c.kind==='avatar-recovery')return <><DS.DSAvatar name={String(c.props.name)} size={Number(c.props.size)} src={recovered?PRESENTATION_IMAGE:String(c.props.src)}/><DS.DSButton variant="secondary" disabled={c.disabled} onClick={()=>setRecovered(true)}>替换有效图片</DS.DSButton></>
 if(c.kind==='watermark')return <DS.DSWatermark text={String(c.props.text)}><p style={{padding:'var(--spacing-24)',minHeight:90}}>{c.children}</p></DS.DSWatermark>
 if(c.kind==='file-list')return <>{files.length?<DS.DSFileList files={files} disabled={c.disabled} onRemove={c.variant==='removable'?fileId=>{setFiles(current=>current.filter(file=>file.id!==fileId));setResult('已移除 '+(files.find(file=>file.id===fileId)?.name??fileId))}:undefined}/>:<DS.DSEmpty title="文件已全部移除" description="刷新页面可恢复示例文件。"/>}{result&&<p role="status">{result}</p>}</>
 if(c.kind==='comment')return <><DS.DSComment author={String(c.props.author)} date={String(c.props.date)} onReply={c.disabled?undefined:()=>setEditing(true)} replies={(c.variant==='reply'||saved.length>0)&&<>{c.variant==='reply'&&<DS.DSComment author="项目成员">已核对公开组件示例。</DS.DSComment>}{saved.map((text,index)=><DS.DSComment key={index} author="我">{text}</DS.DSComment>)}</>}>{c.children}</DS.DSComment>{editing&&<form onSubmit={event=>{event.preventDefault();if(reply.trim()){setSaved(current=>[...current,reply.trim()]);setReply('');setEditing(false)}}}><DS.DSTextArea label="回复内容" value={reply} onChange={setReply}/><DS.DSButton type="submit" disabled={!reply.trim()}>提交回复</DS.DSButton><DS.DSButton onClick={()=>setEditing(false)}>取消</DS.DSButton></form>}</>
 if(c.kind==='guide'){const steps=c.props.steps as {id:string;title:string;content:string}[];return <><p id={id+'-scope'}>项目范围</p><p id={id+'-assets'}>当前资料</p><DS.DSGuide steps={steps.map(step=>({...step,targetId:id+'-'+step.id}))}/></>}
 const Component=DS[c.component as keyof typeof DS] as unknown as ComponentType<Record<string,unknown>>
 if(c.tones){const names:Record<string,string>={info:'处理中',success:'已完成',warning:'待核对',error:'处理失败'};return <div style={{display:'grid',gap:'var(--spacing-8)',minWidth:0}}>{c.tones.map(tone=>createElement(Component,{...c.props,key:tone,tone,title:names[tone]},c.children))}</div>}
 return createElement(Component,c.props,c.children)
}

function TokenCase({model:c}:{model:PresentationVariantCase}) {
 const scope=useRef<HTMLDivElement>(null),[reading,setReading]=useState({value:'',resolved:''}),token=String(c.props.token),alias=token!=='--text-primary'
 useLayoutEffect(()=>{if(!scope.current)return;const style=getComputedStyle(scope.current),next={value:alias?'var(--text-primary)':style.getPropertyValue(token).trim(),resolved:style.color};setReading(previous=>previous.value===next.value&&previous.resolved===next.resolved?previous:next)})
 return <div ref={scope} style={{...(alias?{[token]:'var(--text-primary)'}:{}),color:'var('+token+')'}}><DS.DSTokenInspector label={String(c.props.label)} token={token} source={String(c.props.source)} value={reading.value} resolvedValue={reading.resolved}/></div>
}
