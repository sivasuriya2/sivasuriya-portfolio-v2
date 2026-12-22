const {chromium}=require('playwright-core'),assert=require('node:assert')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
for(const width of [1440,390,320,820,1024]){
const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:width>900?.65:1,reducedMotion:'reduce'})
page.on('pageerror',console.error)
await page.goto(require('url').pathToFileURL(require('path').resolve('dist/index.html')).href)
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

