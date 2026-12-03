import {DSSteps} from '../runtime'
import {ResourceWorkflow,type ResourceWorkflowProps} from './ResourceWorkflow'
export function SteppedResourceWorkflow(props:ResourceWorkflowProps){return <ResourceWorkflow {...props} structure="steps" renderSteps={current=><DSSteps items={['基本信息','补充信息']} current={current}/>}/>}
