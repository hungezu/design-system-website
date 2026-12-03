import {getLocalTimeZone,today} from '@internationalized/date'
import {DSCalendar,DSRangeCalendar} from './index'

/** Today is computed in the viewer's local zone; no historic fixture date is mislabeled. */
export function CalendarTodayExample({range=false,selected=false,disabled=false}:{range?:boolean;selected?:boolean;disabled?:boolean}) {
  const date=today(getLocalTimeZone())
  return range?<DSRangeCalendar aria-label="今日日期范围" isDisabled={disabled} defaultFocusedValue={date} defaultValue={selected?{start:date,end:date.add({days:3})}:undefined}/>
    :<DSCalendar aria-label="今日日历" isDisabled={disabled} defaultFocusedValue={date} defaultValue={selected?date:undefined}/>
}

export function calendarTodayCode(componentId:string,variant:string,packageName:string):string|undefined {
  if(!['calendar','range-calendar'].includes(componentId)||!['today','today-selected'].includes(variant))return undefined
  const range=componentId==='range-calendar',name=range?'DSRangeCalendar':'DSCalendar'
  const value=variant==='today-selected'?(range?' defaultValue={{start:date,end:date.add({days:3})}}':' defaultValue={date}') : ''
  return `import { ${name} } from '${packageName}'\nimport { today, getLocalTimeZone } from '@internationalized/date'\n\nconst date = today(getLocalTimeZone())\n\n<${name} aria-label="${range?'今日日期范围':'今日日历'}" defaultFocusedValue={date}${value} />`
}
