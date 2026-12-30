// The choice belongs to this installation, independently of the save slot.
const storageKey='campus-rush.language'
const preferred=()=>{
 if(typeof location==='undefined')return 'zh'
 try{
   const param=new URLSearchParams(location.search).get('lang')
   if(param==='zh'||param==='en')return param
   return localStorage.getItem(storageKey)==='zh'?'zh':'en'
 }catch{return 'en'}
}
export const language=preferred()
export const isEnglish=language==='en'
let render=s=>s
export function useTranslator(fn){render=fn}
export function label(s){return isEnglish?render(s):s}
export function searchable(value){
 const text=String(value??'')
 return (text+' '+(isEnglish?render(text):'')).toLowerCase()
}
export function matchTerm(values,q){
 const term=q.trim().toLowerCase()
 return !term||values.some(x=>searchable(x).includes(term))
}
export function selectLanguage(code,persist){
 if(!['en','zh'].includes(code)||!persist())return false
 const url=new URL(location.href)
 try{
   localStorage.setItem(storageKey,code)
   url.searchParams.delete('lang')
 }catch{url.searchParams.set('lang',code)}
 if(location.href===url.href)location.reload()
 else location.replace(url.href)
 return true
}
