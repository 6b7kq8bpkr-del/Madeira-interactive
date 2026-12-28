'use strict';
// Ten sam ranking działa w aplikacji i przy porównaniu kolejnych raportów.
const Okazje=(()=>{
  function bands(c){
    return [
      {max:c.wyjatkowa,label:'Wyjątkowa okazja',action:'Kup od razu',tone:'buy'},
      {max:c.cel,label:'Superokazja',action:'Kup',tone:'buy'},
      {max:c.kup,label:'Bardzo dobra cena',action:'Kup przy wygodnym locie',tone:'buy'},
      {max:c.limit,label:'Niezła okazja',action:'Rozważ',tone:'consider'},
      {max:c.przecietna,label:'Przeciętna cena',action:'Czekaj',tone:'wait'},
      {max:Infinity,label:'Drogo',action:'Nie kupuj',tone:'high'}
    ];
  }
  const band=(c,price)=>bands(c).find(b=>price<=b.max);
  const closed=(c,now)=>c.zakupiono||new Date(now).toLocaleDateString('sv-SE',{timeZone:'Europe/Warsaw'})>c.koniec;
  function assess(c,x,now=Date.now()){
    const age=now-Date.parse(x.sprawdzono);
    const fresh=age>=0&&age<86400000;
    const stops=[...x.wylot[2],...x.powrot[2]];
    const count=Math.max(x.wylot[2].length,x.powrot[2].length);
    const weak=count>1||stops.some(([,m])=>m>360);
    const ideal=!weak&&stops.every(([,m])=>m>=120&&m<=300);
    const comfort=weak?'Kompromis':ideal?'Idealna':'Akceptowalna';
    const tier=band(c,x.cena);
    const day=c.wyloty.find(d=>x.wylot[0].startsWith(d.data));
    // Długość lotów w strefach lokalnych sprawdza test_scan.py przed wysłaniem raportu.
    const valid=day&&Number(x.wylot[0].slice(11,13))>=day.od&&x.powrot[0].startsWith(c.powrot)&&
      x.powrot[1].slice(0,10)<=c.warszawaDo&&count<=c.maxZmian&&
      stops.every(([,m])=>m>=c.minPrzesiadka&&m<=c.maxPrzesiadka)&&
      x.dorosli===c.dorosli&&x.waluta==='PLN'&&Number.isFinite(x.cena)&&x.cena>0&&
      x.jedenBilet===true&&x.podreczny===true&&x.kabina?.trim()&&x.url?.startsWith('https://');
    const active=fresh&&valid&&!closed(c,now);
    const buy=Boolean(active&&(x.cena<=c.cel||(ideal&&x.cena<=c.kup)));
    let action=tier.action;
    if(!fresh)action='Archiwalna';
    else if(!valid)action='Do weryfikacji';
    else if(!active)action='Monitoring zakończony';
    else if(buy&&weak)action='Sprawdź kompromis';
    else if(buy&&x.cena>c.cel)action='Kup';
    else if(!buy&&x.cena<=c.kup)action='Rozważ';
    return {offer:x,tier,comfort,weak,fresh,active,buy,action};
  }
  function rank(c,report,now=Date.now()){
    if(report.profil!==c.id)throw Error('Niezgodny profil');
    return report.oferty.map(x=>assess(c,x,now)).sort((a,b)=>a.offer.cena-b.offer.cena);
  }
  function alert(c,report,previous,now=Date.now()){
    const best=rank(c,report,now).find(x=>x.buy);
    if(!best)return null;
    const before=previous?.profil===c.id&&rank(c,previous,Date.parse(previous.sprawdzono)).find(x=>x.buy);
    if(before){
      const a=best.offer,b=before.offer;
      const same=a.linia===b.linia&&JSON.stringify([a.wylot,a.powrot])===JSON.stringify([b.wylot,b.powrot]);
      if(same&&a.cena>=b.cena)return null;
    }
    return {decyzja:best.action,cena:best.tier.label,trasa:best.comfort,oferta:best.offer};
  }
  return {bands,band,closed,rank,assess,alert};
})();
if(typeof module!=='undefined'){
  module.exports=Okazje;
  if(require.main===module){
    const previous=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
    const result=Okazje.alert(require('./profil.json'),require('./raport.json'),previous);
    console.log(JSON.stringify({alert:result},null,2));
  }
}
