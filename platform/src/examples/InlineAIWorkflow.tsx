import {AIChatWorkflow} from './AIChatWorkflow'
import {ResourceWorkflow} from './ResourceWorkflow'
import type {ComponentProps} from 'react'
export function InlineAIWorkflow(props:ComponentProps<typeof AIChatWorkflow>){return <AIChatWorkflow {...props} structure="inline" businessContent={<ResourceWorkflow demoLabelPrefix="资源" demo={props.demo} settingsTarget={props.settingsTarget}/>}/>}
