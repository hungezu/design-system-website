import {useState} from 'react'
import {DSTransfer} from './Transfer'
export function TransferDemo({variant='default',disabled=false}:{variant?:string;disabled?:boolean}){
  const [keys,setKeys]=useState(['reports'])
  return <DSTransfer label="选择资源" items={variant==='empty'?[]:[{id:'policy',label:'政策资料'},{id:'reports',label:'年度报告'},{id:'directory',label:'专家名录'},{id:'locked',label:'受限资料',disabled:true}]} targetKeys={keys} onChange={setKeys} disabled={disabled||variant==='disabled'} titles={['可选资源','已选资源']}/>
}
