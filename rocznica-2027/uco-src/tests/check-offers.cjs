// Kontrola prawdziwych danych raportu, bez sieci i transakcji.
const assert=require('node:assert/strict');
const {rank}=require('../../uco/flight-rules.js');
const P=require('../data/program.json'), M=require('../../uco/loty.json');
assert.ok(Array.isArray(M.oferty));
for(const cap of [M.prog,M.cel,P.budzet.prog,P.budzet.cel,P.loty.monitoring.buenos.celPara/2]) assert.equal(cap,P.budzet.okazja);
assert.equal(P.budzet.okazja,4500);
assert.equal(P.loty.monitoring.buenos.sygnalPara,6000);
assert.ok(M.raport.tydzien==null || typeof M.raport.tydzien.tekst==='string' && Number.isFinite(Date.parse(M.raport.tydzien.do)));
if (M.buenos.krajowePara!=null) assert.ok(M.buenos.krajowe && /T.*(Z|[+-]\d\d:\d\d)$/.test(M.buenos.krajoweSprawdzono));
const now=Date.parse(M.raport.data+'T23:59:59+01:00');
if (M.raport.calosc != null) {
 const r=rank(M.oferty,P.loty.monitoring.reguly,P.budzet,now).find(x=>x.id===M.raport.ofertaId);
 assert.ok(r && r.ready, 'raport.calosc wymaga poprawnej oferty w dniu raportu');
 assert.equal(M.raport.typCeny,'potwierdzona');
 assert.equal(M.raport.calosc, Math.round(r.cena/10)*10);
}
if (/^[🎯🟢]/u.test(M.raport.werdykt)) assert.ok(M.raport.calosc > 0, 'werdykt kupna bez oferty');
console.log('OK: raport nie myli szacunku z ofertą');
