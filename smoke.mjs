import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'msedge'})
try{
 const p=await browser.newPage({viewport:{width:390,height:844}})
 p.setDefaultTimeout(10000)
 const response=p.waitForResponse(r=>r.url().includes('/rest/v1/products'))
 await p.goto(process.argv[2]||'http://localhost:5173')
 assert.equal((await response).status(),200)
 await p.waitForTimeout(400)
 await p.click('[data-cat=Tops]')
 assert.equal(await p.locator('article').count(),4)
 await p.fill('input[type=search]','jeans')
 assert.equal(await p.locator('article').count(),1)
 await p.click('[data-save="2"]')
 await p.click('[data-go=Wishlist]')
 await p.click('.product')
 await p.click('[data-size=M]')
 await p.click('[data-do=add]')
 await p.click('[data-inc]')
 assert.match(await p.innerText('dialog'),/84,000/)
 await p.click('[data-sub]')
 await p.click('[data-do=checkout]')
 await p.fill('[name=buyer]','UI verification demo')
 await p.fill('[name=contact]','000000000')
 await p.fill('[name=delivery]','Test only')
 if(process.argv.includes('--submit')){
 await p.click('form button')
 await p.waitForSelector('text=Demo order received')
 console.log(await p.innerText('dialog'))
 }
 console.log('Checks passed')
}finally{await browser.close()}
