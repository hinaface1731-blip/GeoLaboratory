import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
const p=await browser.newPage({hasTouch:true})
p.setDefaultTimeout(4500)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
const url='http://127.0.0.1:5173/'
const snap=async(name,widths=[1440,390,768,320])=>{
for(const width of widths){
await p.setViewportSize({width,height:850})
await p.evaluate(()=>document.fonts.ready)
await p.waitForTimeout(100)
await p.screenshot({path:'/tmp/'+name+width+'.png',fullPage:true})
if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))errors.push([name,width])
}}
await p.goto(url)
await p.waitForSelector('#probex')
await snap('entry')
await p.tap('#centreProbe')
assert.equal(await p.innerText('#phi'),'0.000 В')
assert.match(await p.innerText('#fieldMagnitude'),/0\.05694/)
await p.locator('#probex').press('End')
assert.match(await p.innerText('#phi'),/^-/)
await p.locator('#probex').press('Home')
assert.doesNotMatch(await p.innerText('#phi'),/^-/)
await p.goto(url+'#field')
await p.setViewportSize({width:390,height:850})
await p.tap('canvas',{position:{x:256,y:56}})
assert.match(await p.innerText('#phi'),/^-/)
await p.click('#lang')
await p.click('#centreProbe')
assert.equal(await p.innerText('#phi'),'0.000 V')
await p.click('#lang')
await browser.close()
assert.deepEqual(errors,[])
console.log('Explore passed')
