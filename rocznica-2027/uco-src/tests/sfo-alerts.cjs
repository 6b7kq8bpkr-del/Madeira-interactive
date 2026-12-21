'use strict';
const assert=require('node:assert/strict');
const rules=require('../../sfo/okazje.js');
const c=require('../../sfo/profil.json');
const now=Date.parse('2026-12-21T09:10:00+01:00');
const base={linia:'Test',sprawdzono:'2026-12-21T09:00:00+01:00',dorosli:2,waluta:'PLN',jedenBilet:true,podreczny:true,kabina:'8 kg',url:'https://test.invalid/',
  wylot:['2027-11-05T10:15','2027-11-05T17:10',[['CPH',140]]],
  powrot:['2027-11-13T18:05','2027-11-14T19:05',[['CPH',250]]]};
const report=(...oferty)=>({profil:c.id,sprawdzono:new Date(now).toISOString(),oferty});
const alert=(x,prior)=>rules.alert(c,report(x),prior,now);
const offer=(cena,m=140)=>({...base,cena,wylot:[...base.wylot.slice(0,2),[['CPH',m]]]});
for(const [n,t,buy] of [[4000,'Wyjątkowa okazja',true],[4000.01,'Superokazja',true],[4500,'Superokazja',true],
  [4500.01,'Bardzo dobra cena',true],[5200,'Bardzo dobra cena',true],[5200.01,'Niezła okazja',false],
  [6000,'Niezła okazja',false],[6000.01,'Przeciętna cena',false],[7000,'Przeciętna cena',false],[7000.01,'Drogo',false]]){
  assert.equal(rules.band(c,n).label,t);
  assert.equal(Boolean(alert(offer(n))),buy);
}
for(const mins of [90,119,120,300,301,360,361,600])assert.equal(Boolean(alert(offer(5000,mins))),mins>=120&&mins<=300);
assert.equal(alert(offer(4500,370)).trasa,'Kompromis');
assert.equal(alert(offer(4500,601)),null);
const good=offer(4100);
for(const invalid of [{jedenBilet:false},{podreczny:false},{kabina:''},{dorosli:1},{waluta:'USD'},{cena:0},
  {sprawdzono:new Date(now-86400000).toISOString()},{sprawdzono:new Date(now+10000).toISOString()},
  {wylot:['2027-11-04T15:59',base.wylot[1],[]]},{powrot:['2027-11-13T18:05','2027-11-15T10:00',[]]}])
  assert.equal(alert({...good,...invalid}),null);
const prior=report(good);
assert.equal(alert({...good,sprawdzono:new Date(now).toISOString()},prior),null);
assert.equal(alert(offer(4200),prior),null);
assert.ok(alert(offer(4000),prior));
assert.equal(rules.alert({...c,zakupiono:true},prior,null,now),null);
assert.equal(rules.alert(c,report(offer(4700,95),offer(4950)),null,now).oferta.cena,4950);
assert.equal(rules.alert(c,report(),prior,now),null);
