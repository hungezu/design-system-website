import {appearanceVariantPlan} from '../design-system/appearance-variant-plan'
import {navigationPlanSnippet} from './navigation-variant-example-code'
export function appearanceVariantSnippet(id:string,variant:string,disabled=false){const plan=appearanceVariantPlan(id,variant,disabled);return plan?navigationPlanSnippet(plan):undefined}
