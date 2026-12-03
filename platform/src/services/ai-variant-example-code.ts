import {aiVariantPlan} from '../design-system/ai-variant-plan'
import {navigationPlanSnippet} from './navigation-variant-example-code'
export function aiVariantExampleSnippet(id:string,variant:string,disabled=false){
 const plan=aiVariantPlan(id,variant,disabled)
 return plan?navigationPlanSnippet(plan):undefined
}
