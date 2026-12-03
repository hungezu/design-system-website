import {isChoiceId,choiceAppearances} from '../design-system/choice-demo'

const localKeys=['variant','appearance','size','orientation']
/** Document location/search/version survive navigation; an example's controls belong to its component. */
export function componentDocumentParams(search:URLSearchParams,sourceId:string|null,targetId:string|null,choiceSupported?:boolean) {
 const next=new URLSearchParams(search)
 next.delete('component')
 if(!targetId||sourceId!==targetId){for(const key of localKeys)next.delete(key);return next}
 const choice=choiceSupported??isChoiceId(targetId)
 if(!choice){for(const key of ['appearance','size','orientation'])next.delete(key);if(next.get('variant')?.startsWith('choice-'))next.delete('variant');return next}
 if(next.has('appearance')&&!choiceAppearances.some(item=>item.value===next.get('appearance')))next.delete('appearance')
 if(next.has('size')&&!['sm','md','lg'].includes(next.get('size')!))next.delete('size')
 if(next.has('orientation')&&!['horizontal','vertical'].includes(next.get('orientation')!))next.delete('orientation')
 return next
}
