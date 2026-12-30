const {buildSync}=require('esbuild')
const {readFileSync,writeFileSync,mkdirSync}=require('node:fs')
mkdirSync('qa',{recursive:true})
const read=p=>readFileSync(p,'utf8')
const js=buildSync({entryPoints:['src/main.js'],define:{'import.meta.env.QA_MEMORY':process.env.PROFILE?'true':'false'},bundle:true,write:false,platform:'browser',format:'iife',target:'es2020',legalComments:'none',minify:true,charset:'utf8'}).outputFiles[0].text
const page=read('src/page.html').replace('/* STYLE */',()=>['game','branch-art','side-games','social-art','social','circle','language'].map(f=>read('src/'+f+'.css')).join('\n')).replace('/* BUNDLE */',()=>js.replaceAll('</script','<\\/script'))
writeFileSync(process.env.PROFILE?'qa/measure.html':'index.html',page+'\n<!--\n'+read('node_modules/three/LICENSE')+'\n-->\n')
