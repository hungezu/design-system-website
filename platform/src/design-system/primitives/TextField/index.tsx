import { useEffect, useRef, useState, type ReactNode, type ComponentProps } from 'react'
import { TextField, Label, Input, TextArea, Text, FieldError } from 'react-aria-components'
import { DSIconAction } from '../IconAction'
import type { FieldAppearance } from '../FieldAppearance'
import './TextField.css'

export type InputSize = 'sm' | 'md' | 'lg'
export interface DSInputProps {
  label: string
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  placeholder?: string
  description?: string
  errorMessage?: string
  required?: boolean
  disabled?: boolean
  readOnly?: boolean
  invalid?: boolean
  size?: InputSize
  appearance?: FieldAppearance
  prefix?: ReactNode
  suffix?: ReactNode
  clearable?: boolean
  maxLength?: number
  name?: string
  className?: string
  autoFocus?: boolean
  type?: ComponentProps<'input'>['type']
  autoComplete?: ComponentProps<'input'>['autoComplete']
  inputMode?: ComponentProps<'input'>['inputMode']
}
export interface DSTextAreaProps extends DSInputProps { rows?: number }

function Field({ label, value, defaultValue = '', onChange, placeholder, description, errorMessage, required, disabled, readOnly, invalid, size = 'md', appearance = 'outline', prefix, suffix, clearable, maxLength, name, className = '', rows, autoFocus, type, autoComplete, inputMode }: DSTextAreaProps) {
  const [localValue, setLocalValue] = useState(defaultValue)
  const current = value === undefined ? localValue : value
  const inputRef = useRef<HTMLInputElement>(null)
  const areaRef = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    const input = rows ? areaRef.current : inputRef.current
    const form = input?.form
    if (!input || !form) return
    // RAC commits native display validation on change/invalid/reset. A valid
    // resubmit (e.g. Enter after input/autofill) may have no intervening change.
    // Let its existing change handler revalidate a stale displayed error;
    // never reset values or override controlled/server validation ourselves.
    const commitValidSubmission = () => {
      if (input.willValidate && input.validity.valid && input.getAttribute('aria-invalid') === 'true') {
        input.dispatchEvent(new Event('change', { bubbles: true }))
      }
    }
    form.addEventListener('submit', commitValidSubmission)
    return () => form.removeEventListener('submit', commitValidSubmission)
  }, [rows])
  const change = (next: string) => { if (value === undefined) setLocalValue(next); onChange?.(next) }
  return <TextField className={`ds-input ds-input--${size} owned-textfield ${className}`} data-field-appearance={appearance} value={current} onChange={change} name={name} isDisabled={disabled} isReadOnly={readOnly} isRequired={required} isInvalid={invalid} maxLength={maxLength}>
    <Label className="ds-input__label">{label}{required && <span className="ds-input__required" aria-hidden="true"> *</span>}</Label>
    <div className="ds-input__box">
      {prefix && <span>{prefix}</span>}
      {rows ? <TextArea autoFocus={autoFocus} autoComplete={autoComplete} inputMode={inputMode} ref={areaRef} rows={rows} className="ds-input__native" placeholder={placeholder} /> : <Input type={type} autoComplete={autoComplete} inputMode={inputMode} autoFocus={autoFocus} ref={inputRef} className="ds-input__native" placeholder={placeholder} />}
      {suffix && <span>{suffix}</span>}
      {clearable && current && !disabled && !readOnly && <DSIconAction semantic="clear-input" iconWeight="filled" compact className="owned-textfield__clear" aria-label={`清空${label}`} onPress={() => { change(''); (rows ? areaRef.current : inputRef.current)?.focus() }} />}
    </div>
    {description && <Text slot="description" className="ds-input__desc">{description}</Text>}
    <FieldError className="ds-input__error">{errorMessage}</FieldError>
  </TextField>
}
export function DSInput(props: DSInputProps) { return <Field {...props} /> }
export function DSTextArea({ rows = 4, ...props }: DSTextAreaProps) { return <Field {...props} rows={Math.max(1, rows)} /> }
