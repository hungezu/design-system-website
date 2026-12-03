import {useState} from 'react'
import {DSInput} from './index'
import {DSButton} from '../Button'

/** A real Input consumer; no authentication or saved password is involved. */
export function PasswordInputExample({disabled=false}:{disabled?:boolean}) {
  const [visible,setVisible]=useState(false)
  return <DSInput label="密码" name="demo-password" type={visible?'text':'password'} autoComplete="new-password" disabled={disabled}
    description="仅用于本地输入演示。"
    suffix={<DSButton type="button" size="sm" variant="tertiary" disabled={disabled} aria-label={visible?'隐藏密码':'显示密码'} aria-pressed={visible}
      onMouseDown={event=>event.preventDefault()} onClick={()=>setVisible(value=>!value)}>{visible?'隐藏':'显示'}</DSButton>}/>
}
