import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const root = new URL('../../',import.meta.url);
const fixture=JSON.parse(await fs.readFile(new URL('sfo/raport.json',root)));
const browser=await chromium.launch();
try {
  for(const width of [1366,390,360]){
    const page=await browser.newPage({viewport:{width,height:900}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.clock.setFixedTime(new Date(fixture.sprawdzono));
    await page.route('**/*',async route=>{
      const url=new URL(route.request().url());
      if(url.hostname!=='test.invalid')return route.abort();
      const file=url.pathname.replace(/^\//,'').replace(/\/$/,'/index.html')||'index.html';
      if(file==='sfo/raport.json' && width===360) return route.fulfill({json:{...fixture,oferty:[],historia:[]}});
      const path=fileURLToPath(new URL(file,root));
      return route.fulfill({path});
    });
    await page.goto('https://test.invalid/'+(width===360?'uco/#loty':''),{waitUntil:'commit'});
    await page.waitForURL('**/sfo/');
    await page.locator('.band').waitFor({timeout:5000});
    assert.equal(await page.locator('.offer').count(),width===360?0:fixture.oferty.length);
    assert.equal(await page.locator('#panel a[href*="kayak.pl/flights/WAW-SFO"]').count()>=2,true);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await page.locator('a[href="#monitoring"]').click();
    await page.locator('#monitoring summary').click();
    assert.equal(await page.locator('#monitoring details').getAttribute('open'),'');
    assert.deepEqual(errors,[]);
    if(process.env.SFO_PREVIEW)await page.screenshot({path:process.env.SFO_PREVIEW+width+'.png',fullPage:true});
    await page.close();
  }
} finally { await browser.close(); }
