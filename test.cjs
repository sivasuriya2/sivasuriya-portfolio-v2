const {chromium}=require('playwright-core'),assert=require('node:assert')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
const home = require('url').pathToFileURL(require('path').resolve('dist/index.html')).href
const intro = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'})
await intro.goto(home)
await intro.waitForFunction(()=>document.querySelector('#count').textContent==='100',null,{timeout:6000})
await intro.waitForSelector('#curtain',{state:'hidden',timeout:3000})
assert(await intro.evaluate(()=>!document.querySelector('main').inert))
await intro.reload()
// Simulate the badge inserted by the free host, which can intercept taps.
await intro.evaluate(()=>{
  const badge=document.createElement('div')
  badge.id='nl-badge-frame'
  badge.style.cssText='position:fixed;right:0;bottom:0;width:197px;height:64px;z-index:9999'
  document.body.append(badge)
})
await intro.click('#skipIntro',{timeout:2500})
assert(await intro.isHidden('#curtain'))
await intro.locator('#home').evaluate(el=>window.scrollTo({top:el.offsetHeight-innerHeight,behavior:'instant'}))
await intro.click('#sound',{timeout:2500})
assert.equal(await intro.getAttribute('#sound','aria-pressed'),'true')
await intro.reload()
await intro.keyboard.press('Escape')
assert(await intro.isHidden('#curtain'))
await intro.goto(home+'?direct#projects')
assert(await intro.isHidden('#curtain'))
await intro.close()
for(const width of [1440,390,320,820,1024]){
const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:width>900?.65:1,reducedMotion:'reduce'})
page.on('pageerror',console.error)
await page.goto(home)
assert(await page.isHidden('#curtain'))
await page.evaluate(()=>document.fonts.ready)
console.log(width,await page.title(),await page.locator('h1').boundingBox())
assert(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth && document.images[0].naturalWidth>0 && !!document.querySelector('time').textContent))
if(width===1440||width===390)await page.screenshot({path:'test-results/'+width+'.png'})
await page.click('#theme')
await page.reload()
assert.equal(await page.getAttribute('html','data-theme'),'light')
if(width===1440) await page.screenshot({path:'test-results/light.png'})
await page.click('#sound')
assert.equal(await page.getAttribute('#sound','aria-pressed'),'true')
await page.click('#sound')
await page.click('nav a[href="#projects"]')
for(const button of await page.locator('article button').all()){
await button.click()
assert(await page.isVisible('dialog'))
await page.keyboard.press('Escape')
}
await page.close()
}
}finally{await browser.close()}
})()

