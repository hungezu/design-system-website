import {useState} from 'react'
import {DSCheckbox,DSCheckboxGroup} from './index'
import {DSButton} from '../Button'
import {choiceSelectionKeys,choiceSelectionOptions,type ChoiceStyle} from '../../choice-demo'
export function ChoiceSelectAllExample({disabled=false,style={}}:{disabled?:boolean;style?:ChoiceStyle}){
 const [selected,setSelected]=useState(choiceSelectionKeys.slice(0,2))
 return <div style={{display:'grid',gap:'var(--spacing-12,12px)',inlineSize:'100%',minInlineSize:0}}>
  <DSCheckbox label="全选权限" checked={selected.length===choiceSelectionKeys.length} indeterminate={selected.length>0&&selected.length<choiceSelectionKeys.length} onChange={all=>setSelected(all?[...choiceSelectionKeys]:[])} disabled={disabled} appearance={style.appearance} size={style.size}/>
  <DSCheckboxGroup label="逐项权限" options={choiceSelectionOptions} value={selected} onChange={setSelected} disabled={disabled} appearance={style.appearance} size={style.size} orientation={style.orientation??'horizontal'}/>
  <div><DSButton size="sm" variant="tertiary" disabled={disabled} onClick={()=>setSelected([])}>清空选择</DSButton></div>
  <output role="status">已选择 {selected.length}/{choiceSelectionKeys.length} 项</output>
 </div>
}
