import { useState } from 'react'
import { DSAvatarGroup, DSImage, DSSelect, DSStack, DSTypography } from '../../runtime'

const meetings = [
  {value:'design',label:'设计复核', time:'11 月 25 日 10:00–11:00', names:['设计负责人','交互设计','内容运营','产品经理']},
  {value:'handoff',label:'开发交接', time:'11 月 26 日 14:00–14:30', names:['前端开发','设计负责人']},
]
export default function EventBrief({logoSrc}: {logoSrc?: string}) {
  const [id,setId]=useState('design')
  const meeting=meetings.find(m=>m.value===id)!
  const invitation=meeting.label + ' · ' + meeting.time
  return <DSStack>
    <DSSelect label="排期事项" options={meetings.map(({value,label})=>({value,label}))} value={id} onChange={setId} />
    <DSStack direction="row" align="center" style={{flexWrap:'wrap'}}>
      {logoSrc && <DSImage src={logoSrc} alt="主办团队标识" width={44} height={44} />}
      <DSTypography copyText={invitation}>{invitation}</DSTypography>
    </DSStack><DSAvatarGroup label="参加人员" members={meeting.names.map(name=>({id:name,name}))} max={2} />
  </DSStack>
}
