import {chromium} from 'playwright-core'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage()
 p.setDefaultTimeout(4000)
 p.on('pageerror',e=>console.log(e.message))
 await p.route('http://localhost:5173/**',r=>{
 const path=new URL(r.request().url()).pathname
 if(path.startsWith('/api/'))return r.fulfill({json:{}})
 const ext=path.split('.').pop()
 return r.fulfill({body:readFileSync('dist'+(path==='/'?'/index.html':path)),contentType:({js:'text/javascript',css:'text/css',webp:'image/webp',woff2:'font/woff2',ttf:'font/ttf'})[ext]||'text/html'})
 })
 for(const width of [1024,390,768,1440,320]){
 await p.setViewportSize({width,height:900})
 await p.goto('http://localhost:5173/')
 await p.waitForSelector('article')
 await p.evaluate(()=>document.fonts.ready)
 await p.locator('.love img').evaluate(img=>{img.loading='eager';return img.decode()})
 console.log(width,await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight]))
 if([1024,390].includes(width))await p.screenshot({path:'../preview-'+width+'.jpg',fullPage:true})
 await p.click('.footCols button')
 await p.click('[aria-label="Next review"]')
 await p.click('[aria-label="Close reviews"]')
 await p.click('.more')
 assert.equal(await p.locator('article').count(),9)
 await p.getByRole('button',{name:'Cookies',exact:true}).click()
 assert.equal(await p.locator('article').count(),2)
 if(width<741)await p.click('.toggle')
 await p.click('a.current + a + a')
 await p.waitForSelector('.book')
 await p.evaluate(()=>document.fonts.ready)
 if(width===390)await p.screenshot({path:'../about-preview.jpg'})
 await p.click('.tools button')
 await p.locator('.clip').first().click()
 await p.waitForSelector('dialog[open]')
 await p.keyboard.press('Escape')
 await p.click('.logo')
 await p.waitForSelector('#menu')
 }
}finally{await browser.close()}
