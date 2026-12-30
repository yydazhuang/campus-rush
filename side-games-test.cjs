const {readFileSync}=require('node:fs')
const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const {buildSync}=require('esbuild')
const read=file=>readFileSync(file,'utf8')
const source=read('src/side-games.js')
const seeds=[-1,...Array.from({length:53},(_,i)=>i),91,2000000421]
const kinds=['route','wire','light','cargo','lens','loom','frame','balance']
async function modelChecks(){
  // Access pure models in the test module only, without a browser or any DOM shim.
  const entry=source+'\nexport {models,randomizer,photoSubject,templates}'
  const {models,randomizer,gameTitles,photoSubject,templates}=await import('data:text/javascript;base64,'+Buffer.from(entry).toString('base64'))
  assert.deepEqual(Object.keys(gameTitles),kinds)
  let count=0
  for(const kind of kinds)for(const seed of seeds)for(const boost of [false,true]){
    const game=models[kind]({...randomizer(seed),boost})
    let state=game.initial
    const trace=JSON.stringify(state)
    assert(!game.won(state),kind+' opened complete at '+seed)
    let moves=0
    while(!game.won(state)&&moves++<70){
      const [choice]=game.hint(state)
      assert.notEqual(choice,'undo',kind+' dead end '+seed)
      const [next]=game.move(state,choice)
      assert.notDeepEqual(next,state,kind+' stalled '+seed)
      state=next
    }
    assert(game.won(state),kind+' did not finish at '+seed)
    assert.equal(JSON.stringify(game.initial),trace,'initial board was mutated')
    count++
  }
  console.log(count,'seed, puzzle and companion combinations are solvable')
  const {branchA}=await import('./src/branch-a.js')
  const {branchB}=await import('./src/branch-b.js')
  let gameCount=0
  for(const [index,story] of [...branchA,...branchB].entries()){
    for(const [,kind,item] of story.cast.flatMap(c=>c.slice(4,6))){
      if(!kinds.includes(kind))continue
      if(kind==='frame')assert(photoSubject(item),'missing subject '+item)
      if(kind==='loom')assert(templates.some(([re])=>re.test(item)),'missing pattern '+item)
      const game=models[kind]({...randomizer(index),boost:false,item})
      let state=game.initial
      for(let i=0;!game.won(state)&&i<70;i++){
        assert(!game.paint(state).includes('NaN'),'invalid drawing '+item)
        state=game.move(state,game.hint(state)[0])[0]
      }
      assert(game.won(state),item+' cannot finish')
      gameCount++
    }
  }
  console.log(gameCount,'playable story branches verified')
}
async function interactiveChecks(){
 const js=buildSync({stdin:{contents:source+'\nwindow.mountGame=mountSideGame'},write:false,bundle:true,format:'iife',target:'es2020'}).outputFiles[0].text
 const b=await chromium.launch({headless:true,channel:'chrome',args:['--disable-gpu']})
 try{
  for(const [width,height,touch] of [[1024,850,false],[330,693,true]]){
    const page=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.setContent(`<meta name="viewport" content="width=device-width,initial-scale=1"><style>${read('src/game.css')}\n${read('src/side-games.css')}#panel{width:min(540px,94vw)}.content{padding:14px}</style>
    <div id="ui"><div id="shade"><div id="panel"><div class="content"><div id="test-board"></div></div></div></div></div>`)
    await page.addScriptTag({content:js})
    await page.evaluate(()=>{
      window.completed=0
      window.root=document.querySelector('#test-board')
      window.start=(kind,goodwill=0)=>window.dispose=window.mountGame(window.root,{seed:47,kind,item:'活动设计观察记录',goodwill},()=>{window.completed++})
    })
    const click=async elem=>touch?elem.tap():elem.click()
    const button=k=>page.locator('[data-sgm-move="'+k+'"]')
    for(const kind of kinds){
      await page.evaluate(kind=>{window.start(kind,4)},kind)
      const fits=await page.evaluate(()=>Array.from(document.querySelectorAll('.sgm-shell,.sgm-head,.sgm-stage,.sgm-tools,.sgm-lenses,.sgm-palette,.sgm-balances,.sgm-loom-bar')).every(el=>el.scrollWidth<=el.clientWidth+2))
      assert(fits,'overflow '+kind+' '+width)
      await click(button('help'))
      assert((await page.locator('.sgm-feedback').textContent()).length>1)
      if(kind!=='frame'){
        await click(page.locator('.sgm-recommend'))
        assert(await button('undo').isEnabled(),kind+' action failed')
        await click(button('undo'))
      }else{
        const rect=await page.locator('.sgm-photo').boundingBox()
        const go=page.locator('.sgm-photo i')
        const circle=await go.boundingBox()
        const x=circle.x+circle.width/2,y=circle.y+circle.height/2
        if(touch)await page.touchscreen.tap(x,y)
        else{
          await page.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2)
          await page.mouse.down()
          await page.mouse.move(x,y,{steps:5})
          await page.mouse.up()
        }
        assert.equal(await go.count(),0,'camera did not move')
      }
      await click(button('renew'))
      const count=await page.evaluate(kind=>{
        const before=window.completed
        const disconnected=document.querySelector('.sgm-shell')
        window.start(kind,4)
        disconnected.querySelector('.sgm-help').click()
        for(let i=0;i<70&&before===window.completed;i++){
          const circle=document.querySelector('.sgm-photo i')
          if(circle)return -1 // Complete the camera using real pointer input below.
          const recommended=document.querySelector('.sgm-recommend')
          if(!recommended)throw Error(kind+' lacks a hint at '+i)
          recommended.click()
        }
        return window.completed-before
      },kind)
      if(kind==='frame'){
        const before=await page.evaluate(()=>window.completed)
        for(let j=0;j<10&&await page.locator('.sgm-complete').count()===0;j++){
          const circle=page.locator('.sgm-photo i')
          if(await circle.count()){
            const rect=await circle.boundingBox()
            const x=rect.x+rect.width/2,y=rect.y+rect.height/2
            if(touch)await page.touchscreen.tap(x,y)
            else await page.mouse.click(x,y)
          }else await click(page.locator('.sgm-recommend'))
        }
        assert.equal((await page.evaluate(()=>window.completed))-before,1)
      }else assert.equal(count,1,'one successful callback '+kind)
      await page.evaluate(()=>{window.dispose();window.dispose()})
      assert.equal(await page.locator('.sgm-shell').count(),0)
    }
    assert.equal(await page.evaluate(()=>window.completed),kinds.length)
    assert.deepEqual(errors,[])
    console.log(width,'px',touch?'touch':'mouse','all boards complete without overflow; undo, reset and cleanup work')
    await page.close()
  }
 }finally{await b.close()}
}
modelChecks().then(interactiveChecks).catch(e=>{console.error(e.message,e.stack.split('\n').filter(x=>x.includes('test.cjs')).join('\n'));process.exitCode=1})
