import { useState } from 'react'
import { DSAvatarGroup, DSButton, DSComment, DSStack, DSTextArea, DSTimeline } from '../../runtime'

const members = ['内容运营', '研究中心', '资料管理员', '质量复核'].map(name => ({ id: name, name }))
export default function ResourceReview() {
  const [notes, setNotes] = useState<string[]>([])
  const [text, setText] = useState('')
  return <DSStack>
    <DSAvatarGroup label="政策资料复核成员" members={members} max={2} />
    <DSTimeline label="资料复核进度" items={[
      { id: 'submit', title: '内容运营已提交资料', date: '11 月 24 日' },
      { id: 'check', title: '研究中心复核', current: true, date: '11 月 25 日' },
    ]} />
    <DSComment author="研究中心" replies={notes.length ? notes.map((note, i) => <DSComment key={i} author="我">{note}</DSComment>) : undefined}>请核对政策资料的适用范围。</DSComment>
    <form onSubmit={e => { e.preventDefault(); if (text.trim()) { setNotes([...notes, text.trim()]); setText('') } }}>
      <DSStack gap="var(--spacing-8)"><DSTextArea label="复核意见" value={text} onChange={setText} />
        <div><DSButton type="submit" disabled={!text.trim()}>添加意见</DSButton></div></DSStack>
    </form>
  </DSStack>
}
