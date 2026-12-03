/** Only an idle public demonstration restatement is redundant with its task title. */
export function hidePublicIdleDemoFeedback(input:{project:boolean;blocked:boolean;unavailable:boolean;state:string;phase?:string}) {
 return !input.project&&!input.blocked&&!input.unavailable&&input.state==='ready'&&['未修改','待操作','布局已就绪'].includes(input.phase??'')
}
