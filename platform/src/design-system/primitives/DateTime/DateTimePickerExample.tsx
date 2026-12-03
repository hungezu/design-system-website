import {useState} from 'react'
import {parseDateTime,parseZonedDateTime,type DateValue} from '@internationalized/date'
import {DSDatePicker} from './index'

/** Existing DatePicker already supports date + time. Preserve its value kind and zone. */
export function DateTimePickerExample({zoned=false,seconds=false,disabled=false}:{zoned?:boolean;seconds?:boolean;disabled?:boolean}) {
  const [value,setValue]=useState<DateValue|null>(()=>zoned?parseZonedDateTime('2026-11-26T14:30+08:00[Asia/Shanghai]'):parseDateTime(seconds?'2026-11-26T14:30:21':'2026-11-26T14:30'))
  return <div><DSDatePicker label={zoned?'预约时间（上海时区）':'预约日期与时间'} value={value} onChange={setValue} isDisabled={disabled} granularity={seconds?'second':'minute'} hourCycle={24}
    description={zoned?'日期与时间共同保存，并保留 Asia/Shanghai 时区。':`日期与时间共同编辑，精确到${seconds?'秒':'分钟'}。`}/><output aria-live="polite">{value?.toString()??'尚未选择'}</output></div>
}

export function dateTimePickerCode(variant:string,packageName:string):string|undefined {
  if(!['date-time','date-time-seconds','zoned-date-time'].includes(variant))return undefined
  const zoned=variant==='zoned-date-time',seconds=variant==='date-time-seconds',parser=zoned?'parseZonedDateTime':'parseDateTime'
  return `import { DSDatePicker } from '${packageName}'\nimport { ${parser} } from '@internationalized/date'\n\n<DSDatePicker label="${zoned?'预约时间（上海时区）':'预约日期与时间'}" defaultValue={${parser}('${zoned?'2026-11-26T14:30+08:00[Asia/Shanghai]':seconds?'2026-11-26T14:30:21':'2026-11-26T14:30'}')} granularity="${seconds?'second':'minute'}" hourCycle={24} />`
}
