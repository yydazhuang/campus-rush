// Shared display adapter for menus, generated maps, in-world signage and UI
// fragments. Keep markup, keys, search inputs and player text unchanged.
import {english} from './localize.js'
import {language,isEnglish,useTranslator} from './language.js'
useTranslator(english)
const zh=/[\u3400-\u9fff]|[「」，《》。！？]/
const exclude='script,style,[translate=no],[data-original]'
const attr=['title','aria-label','alt','placeholder','aria-description']
const units={'每':'Each','羊':'Sheep','批':'groups','元':'yuan','次':'times','格':'tiles','本':'books','种':'ways','份':'parts','水':'Water','栈':'Stack'}
function display(text,node){
 if(!zh.test(text))return text
 const key=text.trim()
 let value=node?.closest?.('#fieldGame,#fieldFeedback')&&units[key]||english(text)
 if(node?.tagName==='text'&&value.length>7&&!node.hasAttribute('textLength')){
   const size=parseFloat(node.getAttribute('font-size'))||13
   const limit=Math.max(size*key.length*1.12,35)
   if(value.length*size*.57>limit){
     node.setAttribute('textLength',String(limit))
     node.setAttribute('lengthAdjust','spacingAndGlyphs')
   }
 }
 return (text.match(/^\s*/u)?.[0]||'')+value+(text.match(/\s*$/u)?.[0]||'')
}
function patch(node){
 if(node.nodeType===3){
   const p=node.parentElement
   if(!p||!zh.test(node.data)||p.closest(exclude))return
   let value=display(node.data,p)
   if(node.previousSibling?.nodeName==='STRONG'&&!/^[ ,.!?]/.test(value))value=' '+value
   if(node.nextSibling?.nodeName==='STRONG'&&!value.endsWith(' '))value+=' '
   if(node.data!==value)node.data=value
   return
 }
 if(node.nodeType!==1||node.matches(exclude))return
 for(const name of attr){
   const v=node.getAttribute(name)
   if(v&&zh.test(v)){
     const translated=display(v,node)
     if(v!==translated)node.setAttribute(name,translated)
   }
 }
 // Do not touch option values used as model keys.
 if(node.tagName==='OPTION'&&!node.hasAttribute('value'))node.value=node.textContent
 for(let c=node.firstChild;c;c=c.nextSibling)patch(c)
}
function localCanvas(){
 // Every dynamic sign is painted on a canvas owned by this game page.
 const ctx=CanvasRenderingContext2D.prototype
 const measure=ctx.measureText
 for(const method of ['fillText','strokeText']){
   const draw=ctx[method]
   ctx[method]=function(text,x,y,max){
     const source=String(text)
     if(!zh.test(source))return draw.apply(this,arguments)
     const translated=english(source)
     if(!Number.isFinite(max))max=Math.max(14,measure.call(this,source).width*1.32)
     return draw.call(this,translated,x,y,max)
   }
 }
 ctx.measureText=function(text){return measure.call(this,english(text))}
}
if(typeof document!=='undefined'){
 document.documentElement.lang=isEnglish?'en':'zh-CN'
 document.title=isEnglish?'Campus Rush · EarthOline | 2.1':'校园风云 · 地球oline | 2.1'
 if(isEnglish){
   if(import.meta.env.QA_MEMORY)window.qaLexicon=new Set()
   localCanvas()
   patch(document.body)
   const changes=new MutationObserver(records=>{
     const work=new Set()
     for(const record of records){
       if(record.type==='childList'){for(const node of record.addedNodes)work.add(node)}
       else work.add(record.target)
     }
     for(const node of work){
       if(!node.isConnected||work.has(node.parentNode))continue
       patch(node)
     }
   })
   changes.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:attr})
 }
}
