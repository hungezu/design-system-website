import {basicVariantPlan} from '../design-system/basic-variant-plan'
import {navigationPlanSnippet} from './navigation-variant-example-code'
export function basicVariantExampleSnippet(id:string,variant:string,disabled=false){const plan=basicVariantPlan(id,variant,disabled);return plan?navigationPlanSnippet(plan):undefined}
