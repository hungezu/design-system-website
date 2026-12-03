import {basicVariantPlan} from '../design-system/basic-variant-plan'
import {DeclarativeTaskExample} from './NavigationVariantExample'
export function BasicVariantExample({id,variant='default',disabled=false}:{id:string;variant?:string;disabled?:boolean}){
 const plan=basicVariantPlan(id,variant,disabled)
 return plan?<DeclarativeTaskExample key={id+':'+variant} plan={plan}/>:null
}
