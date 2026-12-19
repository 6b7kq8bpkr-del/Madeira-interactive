const assert=require('node:assert/strict');
const {rank,assess,reportState}=require('../../uco/flight-rules.js');
const fixture=require('./flight-fixture.cjs');
const P=require('../data/program.json'), R=P.loty.monitoring.reguly, B=P.budzet;
let count=0;
function reject(mutate,pattern) {const o=fixture();mutate(o);const r=assess(o,R,Date.now());assert.equal(r.ready,false);assert.match(r.reasons.join(' '),pattern);count++;}
const good=assess(fixture(),R,Date.now());assert.equal(good.ready,true,good.reasons.join('; '));assert.equal(good.stopHours,32);assert.equal(good.cena,4600);count++;
reject(o=>o.dorosli=1,/2 dorosłych/);
reject(o=>o.sprawdzono='2020-01-01T12:00Z',/ponownego/);
reject(o=>o.koszty[0].status='szacunek',/szacowane/);
reject(o=>o.koszty[0].plnPara='9200',/Koszty/);
reject(o=>o.odcinki[2].kabinowy=false,/bagaż/);
const cabin=fixture();cabin.odcinki.forEach(l=>delete l.bagazKg);assert.equal(assess(cabin,R,Date.now()).ready,true);count++;
reject(o=>o.odcinki[0].wylot='2027-11-04T19:00+01:00',/20:00/);
reject(o=>o.odcinki[5].przylot='2027-11-15T01:00+01:00',/po 14.11/);
reject(o=>o.odcinki[4].wylot='2027-11-13T08:00-03:00',/Postój za krótki/);
reject(o=>o.odcinki[4].wylot='2027-11-12T20:00-03:00',/Brak pobytu/);
reject(o=>o.odcinki[2].z='AEP',/Zmiana lotniska/);
reject(o=>o.odcinki[2].wylot='2027-11-06T03:00-03:00',/Przesiadka poza/);
reject(o=>o.ochronaPotwierdzona=false,/zakres ochrony/);
reject(o=>o.stopoverWTaryfie=false,/Postój niepotwierdzony/);
reject(o=>o.planBUE=false,/hotelu/);
reject(o=>o.odcinki[1].bilet='B',/jednym chronionym bilecie/);
reject(o=>o.odcinki[1].wylot='2027-11-05T17:00',/strefami/);
const split=fixture(3800);split.id='split';split.odcinki[3].bilet='B';
let rs=rank([fixture(4600),split],R,B);assert.equal(rs[0].id,'fixture');assert.equal(rs[1].ready,false);count++;
rs=rank([split],R,B);assert.equal(rs[0].ready,false);assert.match(rs[0].reasons.join(),/jednym chronionym bilecie/);count++;
const now=Date.parse('2026-11-26T12:00:00Z');
for (const raport of [{data:'2026-11-20',profil:R.profil},{data:'2026-11-26'},{data:'2026-11-30',profil:R.profil}]) {const s=reportState({raport,oferty:[]},R,B,now);assert.equal(s.current,false);assert.match(s.headline,/nieaktualny/);count++;}
assert.equal(reportState({raport:{data:'2026-11-26',sprawdzono:'2026-11-26T08:01:00Z',profil:R.profil},oferty:[]},R,B,now).current,true);
assert.deepEqual(rank([],R,B),[]);count++;
console.log('OK:',count,'kontroli ofert, dat, ochrony, bagażu i stopoveru');

// Super okazje: pełne wyceny i niezmienione zabezpieczenia, tylko małe różnice komfortu.
function flexFixture(price=4000) {
  const o=fixture(price); o.id='flex';
  o.odcinki[5].wylot='2027-11-14T13:45+01:00';
  return o;
}
function flexRank(o, others=[], rules=R, budget=B, time=Date.now()) { return rank([...others,o],rules,budget,time).find(x=>x.id===o.id); }
let flex=flexRank(flexFixture());
assert.equal(flex.ready,false); assert.equal(flex.compromise,true);
assert.match(flex.deviations[0],/MAD: 1 h 45 min/);
assert.equal(flex.savingVsStandard,null);
assert.equal(flexRank(flexFixture(4000.01)).compromise,false,'Cena powyżej progu wyklucza wyjątek');
assert.equal(flexRank(flexFixture(4000),[fixture(3900)]).compromise,false,'Wygodniejsza tańsza oferta ma pierwszeństwo');
assert.equal(flexRank(flexFixture(4000),[fixture(4600)]).savingVsStandard,600);
assert.equal(flexRank(flexFixture(),[],{...R,superOkazje:{...R.superOkazje,enabled:false}}).compromise,false);
assert.equal(flexRank(flexFixture(),[],R,{...B,super_okazja:undefined}).compromise,false);
function noFlex(change) { const o=flexFixture(); change(o); assert.equal(flexRank(o).compromise,false); }
noFlex(o=>o.odcinki[5].wylot='2027-11-14T13:44+01:00');
noFlex(o=>o.ochronaPotwierdzona=false);
noFlex(o=>o.potwierdzonaULinii=false);
noFlex(o=>o.kosztyKompletne=false);
noFlex(o=>o.koszty[0].status='szacunek');
noFlex(o=>o.dorosli=1);
noFlex(o=>o.odcinki[0].z='BER');
noFlex(o=>o.odcinki[3].bilet='B');
noFlex(o=>o.odcinki[2].kabinowy=false);
noFlex(o=>o.sprawdzono='2020-01-01T12:00:00Z');
noFlex(o=>o.stopoverWTaryfie=false);
noFlex(o=>o.planBUE=false);
noFlex(o=>o.odcinki[4].wylot='2027-11-13T17:00-03:00');
noFlex(o=>o.odcinki[5].przylot='2027-11-15T01:00+01:00');
noFlex(o=>o.odcinki[0].wylot='2027-11-04T19:00+01:00');
const bue=fixture(4000); bue.odcinki[2].wylot='2027-11-06T04:45-03:00';
assert.equal(flexRank(bue).compromise,true);
bue.odcinki[2].wylot='2027-11-06T04:44-03:00'; assert.equal(flexRank(bue).compromise,false);
const long=fixture(4000); long.odcinki[5].wylot='2027-11-14T21:00+01:00'; long.odcinki[5].przylot='2027-11-14T23:59+01:00';
assert.equal(flexRank(long).compromise,true);
long.odcinki[5].wylot='2027-11-14T21:01+01:00'; assert.equal(flexRank(long).compromise,false);
const duration=fixture(4000); duration.odcinki[0].wylot='2027-11-05T04:00+01:00';
assert.equal(flexRank(duration).compromise,true);
duration.odcinki[0].wylot='2027-11-05T03:59+01:00'; assert.equal(flexRank(duration).compromise,false);
const tooMany=flexFixture(); tooMany.odcinki[1].wylot='2027-11-05T14:45+01:00';
assert.equal(flexRank(tooMany).deviations.length,2);
tooMany.odcinki[2].wylot='2027-11-06T04:45-03:00'; assert.equal(flexRank(tooMany).compromise,false,'Trzy małe kompromisy też są odrzucane');
const expire=flexFixture(); assert.equal(flexRank(expire,[],R,B,Date.now()+25*36e5).compromise,false);
const past=flexFixture(); past.odcinki.forEach(l=>{l.wylot=l.wylot.replace('2027-11','2027-03');l.przylot=l.przylot.replace('2027-11','2027-03');});
assert.equal(flexRank(past).compromise,false);
const report=reportState({oferty:[flexFixture()]},R,B);
assert.equal(report.best,undefined); assert.equal(report.compromise.compromise,true); assert.match(report.headline,/z kompromisem/);
console.log('Super okazje: progi, granice czasów, najwyżej 2 odstępstwa, ochrona i wygasanie - OK');

// Bilet główny ma osobne reguły i historię; krajowe nie stają się darmowe.
{
  const {assessBuenos,buenosDashboard}=require('../../uco/flight-rules.js');
  const cfg=require('../data/program.json').loty.monitoring.buenos;
  const source=structuredClone(require('./buenos-fixture.cjs'));
  const offer=structuredClone(source.buenos.oferty[0]);
  const now=Date.parse(offer.sprawdzono)+1000;
  assert.equal(assessBuenos(offer,cfg,now).ready,true);
  assert.equal(assessBuenos(offer,cfg,now+25*36e5).ready,false);
  for(const change of [{dorosli:1},{cenaPara:null},{cenaPara:0},{jedenBilet:false},{ochronaPotwierdzona:false},{kabinowy:false},{pelnaCenaBiletu:false},{waluta:'EUR'},{profil:'other'},{kierunki:[]}]) {
    assert.equal(assessBuenos({...offer,...change},cfg,now).ready,false);
  }
  for(const mutate of [o=>o.kierunki[1].wylot='2027-11-13T15:59:00-03:00',o=>o.kierunki[0].wylot='2027-11-04T15:59:00+01:00',o=>o.kierunki[0].przylot='2027-11-06T12:00:00-03:00',o=>o.kierunki[0].przesiadki[0].h=1.49,o=>o.kierunki[0].zmianaLotniska=true]) {
    const bad=structuredClone(offer);mutate(bad);assert.equal(assessBuenos(bad,cfg,now).ready,false);
  }
  assert.equal(buenosDashboard(source,cfg,now).gap,null); // bez ceny krajowych brak porównania z celem
  assert.equal(buenosDashboard(source,cfg,now).goalReached,false);
  const local={dorosli:2,potwierdzone:true,kabinowy:true,url:'https://example.org/',z:'EZE',do:'AEP',
    wylot:'2027-11-06T14:15:00-03:00',mendoza:'2027-11-06T16:15:00-03:00',
    powrot:'2027-11-12T13:00:00-03:00',przylot:'2027-11-12T14:40:00-03:00',
    dodatkiPara:0,awaryjny:true,planBUE:true};
  Object.assign(source.buenos,{krajowePara:4867.56,krajoweSprawdzono:offer.sprawdzono,krajowe:local});
  const board=buenosDashboard(source,cfg,now);
  assert.equal(board.target,9000);assert(Math.abs(board.total-16818.66)<.001);assert(Math.abs(board.gap-7818.66)<.001);assert.equal(board.change,-312.2);assert.equal(board.goalReached,false);
  const foreign={...offer,waluta:'EUR',kwotaPara:1300,kurs:4.4,kursData:'2026-12-03',kursZrodlo:'https://nbp.pl/',cenaPara:5720};
  assert.equal(assessBuenos(foreign,cfg,now).ready,true);
  assert.equal(assessBuenos({...foreign,cenaPara:5000},cfg,now).ready,false);
  assert.equal(assessBuenos({...foreign,kursData:'2026-11-01'},cfg,now).ready,false);
  const cheap={...offer,cenaPara:6000};
  const combo=(changes={},details={})=>buenosDashboard({buenos:{oferty:[cheap],krajowePara:3000,
    krajoweSprawdzono:offer.sprawdzono,krajowe:{...local,...details},...changes}},cfg,now);
  const early=structuredClone(cheap);
  early.kierunki[1].wylot='2027-11-13T16:00:00-03:00';
  assert.equal(assessBuenos(early,cfg,now).tier,1);
  assert.equal(combo({oferty:[early]}).stop,25+1/3);
  assert.equal(combo({oferty:[early]}, {przylot:'2027-11-12T15:59:00-03:00'}).total,9000);
  assert.equal(combo({oferty:[early]}, {przylot:'2027-11-12T16:01:00-03:00'}).total,null);
  assert.equal(combo({oferty:[early]}, {przylot:'2027-11-12T15:30:00-05:00'}).total,null);
  Object.assign(early.kierunki[0],{wylot:'2027-11-04T16:00:00+01:00',przylot:'2027-11-05T08:50:00-03:00'});
  const room={od:'2027-11-05',do:'2027-11-06',dorosli:2,waluta:'PLN',cenaPara:490,url:'https://example.com/'};
  const overnight={oferty:[{...early,cenaPara:5400}],noclegDodatkowy:room};
  assert.equal(combo(overnight).matches[0].tier,2);
  assert.equal(combo(overnight).total,8890);
  assert.equal(combo(overnight).goalReached,false);
  assert.equal(combo(overnight,{dodatkiPara:150}).total,9040);
  assert.equal(combo({oferty:[early]}).total,null);
  assert.equal(combo({noclegDodatkowy:room}).total,9000);
  assert.equal(combo({oferty:[early,cheap],noclegDodatkowy:room}).match.id,cheap.id);
  assert.equal(combo({oferty:[early,cheap],noclegDodatkowy:room}).hotelCost,0);
  const {compareBuenos}=require('../../uco/flight-rules.js');
  const model={buenos:{...source.buenos,noclegDodatkowy:room}};
  const screen=buenosDashboard(model,cfg,now);
  const apiRow=day=>({cenaPara:5000,minuty:1240,przesiadkiMin:[],odcinki:[{z:'WAW',do:'EZE',
    wylotLokalny:'2027-11-0'+day+' 16:10',przylotLokalny:'2027-11-0'+(day+1)+' 08:50'}]});
  const scan={sondy:Object.fromEntries([4,5].map(day=>['buenos-2027-11-0'+day,
    {sprawdzono:offer.sprawdzono,dorosli:2,waluta:'PLN',warianty:[apiRow(day)]}]))};
  const outage=compareBuenos(null,scan,cfg,buenosDashboard(null,cfg,now),now);
  assert.equal(outage.summaries.length,2);
  assert.ok(outage.summaries.every(s=>s.first.total===null && !s.first.transfer));
  assert.ok(outage.groups.every(g=>!g.items.length));
  const shown=compareBuenos(model,scan,cfg,screen,now);
  assert.equal(shown.groups[0].items.length,1);
  assert.equal(shown.groups[2].items[0].total,10357.56);
  assert.equal(shown.summaries[1].first.total,null);
  assert.equal(compareBuenos(model,scan,cfg,screen,now+25*36e5).summaries.length,0);
  const ride={url:'https://example.org/',arsPara:[28000,40000]};
  const extra=structuredClone(model);
  extra.buenos.krajowe={...local,waluta:'USD',kurs:4};
  extra.buenos.noclegDodatkowy.nazwa='Hotel';
  extra.buenos.dojazdy={krajoweSprawdzono:offer.sprawdzono,arsZaUsd:1600,
    hotel:{...ride,nazwa:'Hotel',arsPara:[46000,56000]},
    zmiana:{...ride,z:'AEP',rejs:'AR1400',taSamaCenaIPowrot:true,
      wylot:'2027-11-06T19:05:00-03:00',mendoza:'2027-11-06T21:05:00-03:00'}};
  const alternatives=()=>compareBuenos(extra,scan,cfg,buenosDashboard(extra,cfg,now),now);
  const [night,late]=alternatives().summaries.map(s=>s.first);
  assert.deepEqual(night.transfer.range,[10473,10498]);
  assert.deepEqual(late.transfer.range,[9938,9968]);
  assert.equal(late.transfer.buffer,10.25);
  assert.equal(late.fits,false);
  assert.equal(late.total,null);
  assert.deepEqual(alternatives().groups.map(g=>g.items.length),shown.groups.map(g=>g.items.length));
  extra.buenos.dojazdy.zmiana.taSamaCenaIPowrot=false;
  assert.equal(alternatives().summaries[1].first.transfer,null);
  extra.buenos.krajoweSprawdzono=new Date(now).toISOString();
  assert.equal(alternatives().summaries[0].first.transfer,null);
  assert.equal(screen.total,16818.66);
  const overnightOk=combo({...overnight,noclegDodatkowy:{...room,potwierdzony:true,sprawdzono:offer.sprawdzono}});
  assert.equal(overnightOk.goalReached,true);
  const two=structuredClone(early);
  two.kierunki[0].przesiadki[0].h=10.01;
  assert.equal(assessBuenos(two,cfg,now).ready,false);
  assert.equal(combo().matches[0].tier,0);
  assert.equal(combo().goalReached,true);
  assert.equal(combo().stop,32);assert.equal(combo().buffer,6.5);
  for (const krajoweSprawdzono of [undefined,'2026-12-03','bad',new Date(now-24*36e5).toISOString(), new Date(now+1000).toISOString()]) {
    assert.equal(combo({krajoweSprawdzono}).total,null);
    assert.equal(combo({krajoweSprawdzono}).goalReached,false);
  }
  assert.equal(combo({krajoweSprawdzono:new Date(now-24*36e5+1).toISOString()}).goalReached,true);
  for (const bad of [{kabinowy:false},{z:'AEP'},{wylot:'2027-11-06T13:44:00-03:00'},{przylot:'2027-11-12T16:00:00-03:00'},{powrot:'2027-11-11T13:00:00-03:00'}]) assert.equal(combo({},bad).total,null);
  for (const bad of [{dodatkiPara:null},{dodatkiPara:0.01},{awaryjny:false},{planBUE:false}]) assert.equal(combo({},bad).goalReached,false);
  assert.equal(combo({krajowePara:3000.01}).goalReached,false);
  const api=require('../../uco/flight-rules.js');
  const stale={data:'2026-12-02',sprawdzono:new Date(now-24*36e5).toISOString(),profil:R.profil};
  assert.equal(api.reportState({raport:stale},R,B,now).current,false);
  assert.equal(api.weekly({...stale,tydzien:'stara cena'}),'');
  assert.match(api.weekly({...stale,tydzien:{do:'2026-11-29',tekst:'test'}}),/2026-11-29/);
  assert.equal(api.weekly({...stale,tydzien:{do:'2026-11-22',tekst:'test'}}),'');
  assert.equal(buenosDashboard({buenos:{oferty:[cheap],krajowePara:3001}},cfg,now).goalReached,false);
  assert.equal(buenosDashboard({buenos:{oferty:[cheap]}},cfg,now).goalReached,false);
  assert.equal(buenosDashboard({buenos:{oferty:[cheap],krajowePara:3000}},cfg,now).change,null);
  assert.equal(buenosDashboard(null,cfg,now).available,false);
  assert.equal(buenosDashboard(source,cfg,now+25*36e5).best,null);
  const unrelated=structuredClone(source);unrelated.buenos.historia[0].porownanieId='different-flight';
  assert.equal(buenosDashboard(unrelated,cfg,now).change,null);
  console.log('Buenos: cel całej podróży z krajowymi, bagaż, godziny, ochrona, wygasanie i porównywalny trend - OK');
}

{
  const P=require('../data/program.json'), {projection}=require('../../uco/flight-rules.js');
  const o=fixture(4500);o.odcinki[3].bilet='B';o.awaryjny=true;
  const cost={...o.koszty[0],sprawdzono:o.sprawdzono};
  o.koszty=[{...cost,plnPara:8000},{...cost,plnPara:1000}];
  const view=()=>projection({oferty:[],openJaw:[o]},P.loty.monitoring,P.budzet);
  assert.equal(view().current.price,9000);assert.equal(view().report.best,undefined);
  o.koszty[1].plnPara+=0.01;assert.match(view().headline,/Ponad limit/);
  o.odcinki[1].bilet='B';assert.equal(view().current,undefined);
  o.odcinki[1].bilet='A';o.koszty[1].sprawdzono='2020-01-01T10:00Z';assert.equal(view().current,undefined);
}
