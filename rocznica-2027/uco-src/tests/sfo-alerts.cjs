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
const nonstop={...offer(8700),linia:'LOT',wylot:[...base.wylot.slice(0,2),[]],powrot:[...base.powrot.slice(0,2),[]]};
const directReport=report(nonstop);
assert.equal(rules.newDirect(c,directReport,prior,now).length,2);
assert.equal(rules.newDirect(c,directReport,directReport,now).length,0);
assert.equal(alert(nonstop),null);
const single={...report(),lotBezposredni:[{kierunek:'powrot',data:c.powrot,url:base.url,sprawdzono:base.sprawdzono}]};
assert.equal(rules.newDirect(c,single,prior,now).length,1);
assert.equal(rules.newDirect(c,single,prior,now+86400000).length,0);
const compare=(...items)=>rules.compare(rules.rank(c,report(...items),now));
assert.equal(compare(good,nonstop).top.offer,nonstop);
assert.equal(compare(good,nonstop).verdict,'Nie dopłacaj');
assert.equal(compare(offer(4800,95),offer(4950)).verdict,'Warto dopłacić');
const via=(linia,hub)=>({...good,linia,...Object.fromEntries(['wylot','powrot'].map(k=>[k,[...base[k].slice(0,2),[[hub,150]]]]))});
const preferred=[via('SAS','CPH'),via('SWISS','ZRH'),via('KLM','AMS'),via('Lufthansa','FRA')];
for(let i=0;i<3;i++)assert.equal(compare(...preferred.slice(i).reverse()).top.offer,preferred[i]);
const october={...nonstop,cena:5900,wylot:['2027-10-20T17:30','2027-10-20T20:50',[]],powrot:['2027-10-28T16:20','2027-10-29T12:40',[]]};
assert.equal(rules.assess(c,october,now).active,true);
assert.equal(rules.assess(c,{...october,powrot:base.powrot},now).active,false);
assert.equal(rules.newDirect(c,report(october),prior,now).length,2);
assert.equal(rules.savings(c,rules.rank(c,report(october,offer(6900)),now)).worth,true);
assert.equal(rules.savings(c,rules.rank(c,report(october,offer(6899)),now)).worth,false);
assert.equal(rules.savings(c,rules.rank(c,report(october),now)).diff,null);
const la={data:'2027-11-05',powrot:c.powrot,trasa:'SFO-LAX',cel:'pobyt',dorosli:2,waluta:'PLN',podreczny:true,potwierdzono:true,jedenBiletGlowny:true,bezpiecznyTransfer:true,opis:'Test',url:base.url,sprawdzono:base.sprawdzono,bilety:4000,lokalne:450,transfery:150,noclegi:800};
const options=rules.losAngeles(c,{...report(offer(5000)),lax:[la,{...la,lokalne:null},{...la,bezpiecznyTransfer:false}]},now).flatMap(d=>d.options);
assert.equal(options.length,1);
assert.equal(options[0].delta,400);
assert.equal(rules.costLA(la),5400);
assert.equal(rules.costLA({...la,transfery:null}),null);
const periods=rules.dates(c);
assert.deepEqual(periods.slice(0,4).map(x=>x.leave.length),[4,5,4,4]);
assert.deepEqual(periods[0].leave,['2027-11-08','2027-11-09','2027-11-10','2027-11-12']);
const sat={...good,wylot:['2027-11-06T10:15','2027-11-06T17:10',[['CPH',140]]]};
const short={...sat,powrot:['2027-11-12T18:05','2027-11-13T19:05',[['CPH',250]]]};
assert.equal(rules.assess(c,sat,now).priority,1);
assert.equal(rules.assess(c,short,now).priority,4);
assert.equal(rules.alert(c,report(short,good,sat),null,now).oferta,sat);
