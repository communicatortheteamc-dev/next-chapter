import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH});
const page=await browser.newPage({reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
const base=process.env.QA_BASE_URL||'http://localhost:3000';
try{
 for(const width of [360,390,768,1024,1440]){
  await page.setViewportSize({width,height:width<701?844:1000});await page.goto(base,{waitUntil:'networkidle'});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Home overflow '+width);
  await expect(page.getByRole('link',{name:'Discover the Corset',exact:true}).first()).toBeVisible();
  await expect(page.locator('.product-card')).toHaveCount(0);
  for(let y=0;y<await page.evaluate(()=>document.body.scrollHeight);y+=600){await page.evaluate(y=>scrollTo(0,y),y);await page.waitForTimeout(100);}
  await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
  if([390,1440].includes(width))await page.screenshot({path:`artifacts/wearnextchapter-home-${width}.png`,fullPage:true});
  await page.goto(base+'/products/the-green-corset',{waitUntil:'networkidle'});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Product overflow '+width);
  await expect(page.getByRole('button',{name:'XS — confirm sizing',exact:true})).toBeDisabled();
  await page.getByRole('button',{name:'Size & measurements'}).click();await expect(page.getByRole('dialog')).toContainText('34.0');await expect(page.getByRole('dialog')).toContainText('28.0');await page.getByRole('button',{name:'Close',exact:true}).click();
  await page.evaluate(()=>{document.activeElement?.blur();scrollTo({top:0,behavior:'instant'});});await page.waitForTimeout(150);if([390,1440].includes(width)){await page.screenshot({path:`artifacts/wearnextchapter-product-${width}.png`,fullPage:true});if(width===390)await page.screenshot({path:'artifacts/wearnextchapter-product-mobile-first-screen.png'});}
  console.log('Responsive home, product and measurement guide:',width);
 }
 await page.setViewportSize({width:390,height:844});
 await page.getByRole('button',{name:'Add to Bag',exact:true}).first().click();await expect(page.getByRole('status')).toContainText('Please select your size');
 await page.getByRole('button',{name:'M',exact:true}).click();await expect(page.getByRole('button',{name:'M',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'Add to Bag',exact:true}).first().click();await expect(page.getByRole('dialog')).toContainText('Emerald Grace Structured Strapless Corset Top');await expect(page.getByRole('dialog')).toContainText('Size M');await expect(page.getByRole('dialog')).toContainText('₹4,999');await page.screenshot({path:'artifacts/wearnextchapter-bag-mobile.png'});
 await page.getByRole('button',{name:'Close',exact:true}).click();await page.goto(base+'/cart',{waitUntil:'networkidle'});await expect(page.locator('.cart-items')).toContainText('Size M');await expect(page.locator('.order-summary .total')).toContainText('₹4,999');
 await page.goto(base+'/checkout',{waitUntil:'networkidle'});await expect(page.getByLabel('Email address',{exact:true})).toBeVisible();await expect(page.locator('.order-summary')).toContainText('₹4,999');await expect(page.getByText('Cash on delivery',{exact:true})).toHaveCount(0);
 for(const path of ['/contact','/shipping','/returns','/faq','/about','/privacy','/terms','/account']){await page.goto(base+path,{waitUntil:'networkidle'});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'Overflow '+path);}
 await page.goto(base+'/contact');await expect(page.locator('a[href="mailto:nextchapterwear2026@gmail.com"]').first()).toBeVisible();await expect(page.locator('a[href="https://wa.me/919542138373"]').first()).toBeVisible();
 assert.deepEqual(errors,[]);console.log('Size validation, bag total, persistence, guest checkout, policies and contact links pass. No browser errors. No orders placed.');
}finally{await browser.close();}
