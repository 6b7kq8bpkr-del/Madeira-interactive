import './sfo-alerts.cjs';
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const root=new URL('../../',import.meta.url);
const read=async file=>JSON.parse(await fs.readFile(new URL('sfo/'+file,root)));
const fixture=await read('raport.json'), config=await read('profil.json');
const scan=await read('skan.json');
const checked='2026-12-28T09:00:00+01:00';
const base={
  dorosli:2,waluta:'PLN',jedenBilet:true,podreczny:true,kabina:'8 kg',url:'https://test.invalid/',
  sprawdzono:checked,taryfa:'Light',wylot:['2027-11-05T10:15','2027-11-05T17:10',[['CPH',140]]],
  powrot:['2027-11-13T18:05','2027-11-14T19:05',[['CPH',250]]]
};
const sample={...fixture,sprawdzono:checked,oferty:[
  {...base,linia:'A',cena:5150},
  {...base,linia:'B',cena:4800,wylot:['2027-11-05T04:25','2027-11-05T13:35',[['FRA',115]]],powrot:['2027-11-13T19:25','2027-11-14T18:55',[['ZRH',90]]]},
  {...base,linia:'C',cena:3100,podreczny:false}],
  kontrole:[{zrodlo:'SAS · 4.11',opis:'Długi postój',url:'https://test.invalid/'},{zrodlo:'Inna linia',opis:'5.11, przylot 14.11',url:'https://test.invalid/'}],
  historia:[{data:'2026-12-20',cena:5000},{data:'2026-12-28',cena:4800}]};
const browser=await chromium.launch();
try{
  for(const [width,report] of [[1366,fixture],[1024,sample],[390,sample],[360,{...fixture,oferty:[],historia:[]}],[320,fixture]]){
    const page=await browser.newPage({viewport:{width,height:900},serviceWorkers:'block'});
    page.setDefaultTimeout(5000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.clock.setFixedTime(new Date(report.sprawdzono));
    let broken=false;
    await page.route('**/*',route=>{
      const url=new URL(route.request().url());
      if(url.hostname==='raw.githubusercontent.com'&&report===sample)
        return route.fulfill({json:{...scan,sprawdzono:checked,sondy:{[scan.plan[0].id]:{sprawdzono:checked,cenaWstepnaPara:3500}}}});
      if(url.hostname!=='test.invalid')return route.abort();
      const file=url.pathname.replace(/^\//,'').replace(/\/$/,'/index.html')||'index.html';
      if(file==='sfo/raport.json')return broken?route.abort():route.fulfill({json:report});
      return route.fulfill({path:fileURLToPath(new URL(file,root))});
    });
    const at=s=>page.locator(s);
    const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Szerokość '+width);
    await page.goto('https://test.invalid/'+(width===360?'uco/#loty':''),{waitUntil:'commit'});
    await page.waitForURL('**/sfo/');
    await at('.band').waitFor();
    await at('#reload:enabled').waitFor();
    assert.equal(await at('#plan,#podroz,#transport,#budzet').count(),0);
    assert.equal(await at('#rules li').count(),6);
    assert.equal(await at('#compare a[href*="kayak.pl/flights/WAW-SFO"]').count(),config.wyloty.length+config.wczesniej.length);
    assert.equal(await at('#compare a[href*="google.com/travel/flights"]').count(),config.wyloty.length+config.wczesniej.length);
    await fits();
    if(report===sample){
      assert.equal(await at('#offers>.offer').count(),2);
      assert.match(await at('#compare').innerText(),/3500/);
      assert.match(await at('#decision').innerText(),/4800/);
      assert.match(await at('#decision strong').innerText(),/5150/);
      assert.equal(await at('.verdict.buy').count(),1);
      assert.match(await at('.choices').innerText(),/Warto dopłacić · 350 zł/);
      await at('#sort').selectOption('comfort');
      assert.equal(await at('.offer h3').first().innerText(),'A');
      await at('#sort').selectOption('price');
      await at('#la > details summary').click();await at('#laExtra').fill('350');
      assert.match(await at('#laResult').innerText(),/4450/);
      await at('#laDate').selectOption('2027-10-20');
      assert.match(await at('#laLink a').first().getAttribute('href'),/2027-10-20.2027-10-28/);
      await fits();
      const carrier=()=>at('#offers>.offer h3').first().innerText();
      assert.equal(await carrier(),'B');
      assert.equal(await carrier(),'B');
      await at('#sort').selectOption('time');
      assert.equal(await carrier(),'A');
      await at('#sort').selectOption('arrival');
      assert.equal(await carrier(),'B');
      assert.match(await at('#offers>.offer').nth(1).innerText(),/14 h 55 min/);
      assert.match(await at('#offers>.offer').nth(1).innerText(),/16 h/);
      await at('.offer summary').first().click();
      assert.match(await at('.offer details').first().innerText(),/8 kg/);
      await at('#historia summary').click();
      assert.equal(await at('#historia tbody tr').count(),2);
      await fits();
      await at('#dates [data-date="2027-10-20"]').click();
      assert.equal(await at('#offers>.offer').count(),0);
      await at('#filters [data-date="2027-11-04"]').click();
      assert.equal(await at('#offers .offer').count(),0);
      assert.equal(await at('.verdict.buy').count(),0);
      await at('#why').click();
      assert.equal(await at('#checks article').count(),1);
      await at('#query').fill('dlugi');
      assert.match(await at('#checks').innerText(),/SAS/);
      await at('#filters [data-date=""]').click();
      await page.clock.setFixedTime(new Date(Date.parse(checked)+86400000));
      await at('#filters [data-date="2027-11-05"]').click();
      assert.equal(await at('#offers>.offer').count(),0);
      assert.equal(await at('.archive .offer').count(),3);
      assert.equal(await at('.verdict.buy').count(),0);
      broken=true;
      await at('#reload').click();
      await at('#notice:not(:empty)').waitFor();
      assert.equal(await at('#panel').isVisible(),true);
    }else{
      assert.equal(await at('#offers>.offer').count(),report.oferty.length);
      assert.equal(await at('.offer .price-tag').count(),report.oferty.length);
      assert.equal(await at('.offer .comfort').count(),report.oferty.length);
      if(!report.oferty.length)assert.equal(await at('.verdict').count(),0);
      await at('#monitoring summary').click();
      assert.equal(await at('#monitoring details[open]').count(),1);
      await fits();
    }
    assert.deepEqual(errors,[]);
    await page.close();
  }
}finally{await browser.close()}
