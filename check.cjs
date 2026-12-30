const {chromium}=require('playwright-core')
const {pathToFileURL}=require('url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:+process.argv[2]||1440,height:+process.argv[3]||900}})
 page.on('console',m=>console.log(m.text().substring(0,800)))
 page.on('pageerror',e=>console.log('ERROR',e))
 await page.goto(pathToFileURL(require('path').resolve('index.html')).href)
 await page.waitForTimeout(1700)
 await page.waitForTimeout(220)
 await page.screenshot({path:'preview.png'})
 console.log(await page.evaluate(()=>document.body.innerText.slice(0,500)))
 }finally {await b.close()}
})()
