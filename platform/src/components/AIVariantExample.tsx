import {aiVariantPlan} from '../design-system/ai-variant-plan'
import {DeclarativeTaskExample} from './NavigationVariantExample'
export function AIVariantExample({id,variant='default',disabled=false}:{id:string;variant?:string;disabled?:boolean}){
 const plan=aiVariantPlan(id,variant,disabled)
 return plan?<div className={`ai-example ai-example--${id}`}><DeclarativeTaskExample key={id+':'+variant} plan={plan}/><p className="ai-example-note">本地交互示例，不会调用模型或上传文件。</p></div>:null
}
