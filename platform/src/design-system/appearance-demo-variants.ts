/** Page-level example choices; the actual recipes live in the shared primitives. */
const choices=(items:[string,string][])=>items.map(([id,label])=>({id:`appearance-${id}`,label}))
const feedback=choices([['soft','柔和背景'],['outline','描边'],['filled','实底'],['semantic','语义对照'],['long','长文字']])
const surfaces=choices([['outline','描边'],['subtle','弱背景'],['raised','浮起'],['plain','无边框'],['compact','紧凑'],['long','长文字']])
export const APPEARANCE_DEMO_VARIANTS:Record<string,{id:string;label:string}[]>={
 tag:[...feedback,...choices([['removable','可移除描边']])],badge:feedback,message:[...feedback,...choices([['compact','紧凑']])],
 alert:[...feedback,...choices([['compact','紧凑']])],notification:[...feedback,...choices([['compact','紧凑']])],card:surfaces,surface:surfaces,
}
