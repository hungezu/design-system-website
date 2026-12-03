import {appearanceVariantPlan} from '../design-system/appearance-variant-plan'
import {DeclarativeTaskExample} from './NavigationVariantExample'
export function AppearanceVariantExample({id,variant,disabled=false}:{id:string;variant:string;disabled?:boolean}){const plan=appearanceVariantPlan(id,variant,disabled);return plan?<DeclarativeTaskExample key={id+':'+variant} plan={plan}/>:null}
