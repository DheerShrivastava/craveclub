import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
// Keep test checkout open regardless of local time. Only the isolated test process uses this clock.
const clock="Date.now=()=>Date.parse('2026-12-16T12:00:00+05:30')"
const server=spawn(process.execPath,['--env-file=.env','--input-type=module','-e',clock+";await import('./server.mjs')"],{cwd:'../backend',env:{...process.env,PORT:'3055',DB_FILE:':memory:'},stdio:'inherit'})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const context=await browser.newContext({viewport:{width:390,height:840}})
await context.addInitScript({content:clock})
await context.route('http://localhost:5173/**',r=>{
 const path=new URL(r.request().url()).pathname
 const ext=path.split('.').pop()
 return r.fulfill({body:readFileSync('dist'+(path==='/'?'/index.html':path)),contentType:({js:'text/javascript',css:'text/css',webp:'image/webp',ttf:'font/ttf'})[ext]||'text/html'})
})
await context.route('**/api/**',async r=>{
 const response=await r.fetch({url:r.request().url().replace('localhost:5173','127.0.0.1:3055')})
 await r.fulfill({response})
})
const p=await context.newPage()
p.setDefaultTimeout(8000)
p.on('pageerror',e=>console.log(e.message))
await p.goto('http://localhost:5173/')
await p.waitForSelector('#cart')
assert.equal(await p.evaluate(()=>document.body.scrollWidth),390)
await p.locator('article button').first().click()
await p.click('#cart')
await p.click('text=Checkout ·')
await p.fill('input[autocomplete=name]','Test Baker')
await p.fill('input[type=tel]','9876540000')
await p.click('text=Delivery')
await p.selectOption('select','Outside Mumbai')
await p.fill('textarea','Test lane 999999')
await p.click('text=Next ·')
await p.fill('dialog input','ORDER001')
await p.reload()
assert.equal(await p.inputValue('dialog input'),'ORDER001')
await p.click('text=Place order')
await p.waitForSelector('text=received.')
await p.click('text=Done')
const opened=context.waitForEvent('page')
await p.click('.owner')
const admin=await opened
admin.setDefaultTimeout(8000)
await admin.fill('[name=user]','owner')
await admin.fill('[name=password]',readFileSync('../backend/credentials.local','utf8').trim().split('Password: ')[1])
await admin.click('text=Sign in')
await admin.waitForSelector('text=Test Baker')
admin.on('dialog',d=>d.accept())
const ref=(await admin.locator('.ticket small').first().innerText()).split(' ')[0]
const draft=new URL(await admin.getByText('Draft WhatsApp').getAttribute('href'))
assert.equal(draft.origin+draft.pathname,'https://web.whatsapp.com/send')
assert.equal(draft.searchParams.get('phone'),'919876540000')
const native=new URL(await admin.getByText('Open desktop app').getAttribute('href'))
assert.equal(native.protocol,'whatsapp:')
assert.equal(native.search,draft.search)
await context.route('https://web.whatsapp.com/**',r=>r.fulfill({body:'Intercepted test'}))
const popup=context.waitForEvent('page')
await admin.getByText('Draft WhatsApp').click()
const chat=await popup
await chat.waitForLoadState()
assert.equal(chat.url(),draft.href)
await chat.close()
await admin.getByText('Chat won’t open?').click()
assert.equal(await admin.inputValue('.waHelp textarea'),draft.searchParams.get('text'))
assert(draft.searchParams.get('text').includes(ref.slice(1)))
assert(draft.searchParams.get('text').includes('Payment Status: Verification pending'))
assert(!draft.searchParams.get('text').includes('payment has been received'))
assert.match(ref,/^#[0-9]{2}[a-z]testbaker0000$/)
for(const term of ['missing',ref,'Baker','0000']){
 await admin.fill('.orderSearch',term)
 assert.equal(await admin.locator('.ticket').count(),term==='missing'?0:1)
}
await admin.fill('.orderSearch','')
await admin.click('text=All orders')
await admin.waitForSelector('.history table')
assert.equal(await admin.locator('.ticket').count(),0)
for(const width of [390,1366]){
 await admin.setViewportSize({width,height:820})
 assert(await admin.evaluate(()=>document.body.scrollWidth<=innerWidth))
 await admin.click('.orderRef')
 await admin.waitForSelector('.extra .waPrimary')
 assert((await admin.locator('.extra').innerText()).includes('Test lane'))
 await admin.click('.orderRef')
}
await admin.click('text=Confirm payment')
await admin.waitForSelector('text=Mark as done')
await admin.click('.orderRef')
const confirmed=new URL(await admin.locator('.extra .waPrimary').getAttribute('href')).searchParams.get('text')
for(const part of ['Hi Test Baker! 🍰','*Craveclub*','payment has been received','*Your Order Details*','Order ID: '+ref,'Order: 1 × Choco Chunk','Total Amount: ₹95','Order Type: Delivery','Payment Status: Confirmed ✅','*Team Craveclub* 🧁'])assert(confirmed.includes(part),part)
await admin.click('.orderRef')
await admin.click('text=Mark as done')
await admin.waitForSelector('text=Done ✓')
const csv=admin.waitForEvent('download')
await admin.click('text=Download CSV')
const output=readFileSync(await (await csv).path(),'utf8')
assert(output.includes('"payment_done","delivery_done"')&&output.includes('"Yes","Yes"'))
await admin.click('text=Analysis')
await admin.waitForSelector('text=1 sold')
assert.equal((await fetch('http://127.0.0.1:3055/api/orders')).status,401)
await p.locator('article button').first().click()
await p.click('#cart')
await p.click('text=Checkout ·')
await p.fill('input[autocomplete=name]','Test Pickup')
await p.fill('input[type=tel]','9876540000')
await p.click('text=Next ·')
await p.fill('dialog input','ORDER002')
await p.click('text=Place order')
await p.waitForSelector('text=received.')
await admin.click('text=Today’s orders')
await admin.click('text=Refresh')
await admin.waitForSelector('text=Test Pickup')
assert.equal(await admin.locator('.ticket h3').first().textContent(),'Test Pickup')
console.log('Pickup, newest first, checkout, restore, new tab, login, statuses, analysis and access control passed')
}finally{await browser.close();server.kill()}






