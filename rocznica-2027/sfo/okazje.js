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
  const matches=(x,d)=>x.wylot[0].startsWith(d.data)&&x.powrot[0].startsWith(d.powrot);
  function dates(c){
    const pairs=[...c.dodatkowe,...c.wczesniej,...c.wyloty.map(d=>({...d,powrot:c.powrot,warszawaDo:c.warszawaDo}))];
    return pairs.map(d=>{
      const priority=c.priorytety.indexOf(d.data+'/'+d.powrot)+1;
      const key=d.data+(pairs.some(p=>p.data===d.data&&p.powrot!==d.powrot)?'/'+d.powrot:'');
      const leave=[];
      for(let ms=Date.parse(d.data);ms<=Date.parse(d.warszawaDo);ms+=86400000){
        const date=new Date(ms),iso=date.toISOString().slice(0,10);
        if(date.getUTCDay()%6!==0&&!c.swieta.includes(iso))leave.push(iso);
      }
      return {...d,priority,key,leave,nights:(Date.parse(d.powrot)-Date.parse(d.data))/86400000};
    }).sort((a,b)=>a.priority-b.priority);
  }
  function savings(c,rows){
    const lowest=group=>rows.filter(x=>x.active&&group.some(d=>x.offer.wylot[0].startsWith(d.data))).sort((a,b)=>a.offer.cena-b.offer.cena||a.priority-b.priority)[0]?.offer;
    const early=lowest(c.wczesniej||[]),standard=lowest(dates(c).filter(d=>d.data.startsWith("2027-11")));
    const diff=early&&standard?Math.round((standard.cena-early.cena)*100)/100:null;
    return {early,standard,diff,worth:diff!==null&&diff>=c.oszczednosc&&early.cena<=c.limit};
  }
  function assess(c,x,now=Date.now()){
    const age=now-Date.parse(x.sprawdzono);
    const fresh=age>=0&&age<86400000;
    const stops=[...x.wylot[2],...x.powrot[2]];
    const count=Math.max(x.wylot[2].length,x.powrot[2].length);
    const weak=count>1||stops.some(([,m])=>m>360);
    const ideal=!weak&&stops.every(([,m])=>m>=120&&m<=300);
    const comfort=weak?'Kompromis':ideal?'Idealna':'Akceptowalna';
    const tier=band(c,x.cena);
    const day=dates(c).find(d=>matches(x,d));
    // Długość lotów w strefach lokalnych sprawdza test_scan.py przed wysłaniem raportu.
    const valid=day&&Number(x.wylot[0].slice(11,13))>=day.od&&x.powrot[0].startsWith(day.powrot)&&
      x.powrot[1].slice(0,10)<=day.warszawaDo&&count<=c.maxZmian&&
      stops.every(([,m])=>m>=c.minPrzesiadka&&m<=c.maxPrzesiadka)&&
      x.dorosli===c.dorosli&&x.waluta==='PLN'&&Number.isFinite(x.cena)&&x.cena>0&&
      x.jedenBilet===true&&x.podreczny===true&&x.kabina?.trim()&&x.url?.startsWith('https://');
    const active=fresh&&Boolean(valid)&&!closed(c,now);
    const buy=Boolean(active&&(x.cena<=c.cel||(ideal&&x.cena<=c.kup)));
    let action=tier.action;
    if(!fresh)action='Archiwalna';
    else if(!valid)action='Do weryfikacji';
    else if(!active)action='Monitoring zakończony';
    else if(buy&&weak)action='Sprawdź kompromis';
    else if(buy&&x.cena>c.cel)action='Kup';
    else if(!buy&&x.cena<=c.kup)action='Rozważ';
    return {priority:day?.priority,offer:x,tier,comfort,weak,fresh,active,buy,action};
  }
  function rank(c,report,now=Date.now()){
    if(report.profil!==c.id)throw Error('Niezgodny profil');
    return report.oferty.map(x=>assess(c,x,now)).sort((a,b)=>a.offer.cena-b.offer.cena||a.priority-b.priority);
  }
  function preferred(rows){
    return rows.filter(x=>x.buy).sort((a,b)=>a.priority-b.priority||a.offer.cena-b.offer.cena)[0];
  }
  function alert(c,report,previous,now=Date.now()){
    const best=preferred(rank(c,report,now));
    if(!best)return null;
    const before=previous?.profil===c.id&&preferred(rank(c,previous,Date.parse(previous.sprawdzono)));
    if(before){
      const a=best.offer,b=before.offer;
      const same=a.linia===b.linia&&JSON.stringify([a.wylot,a.powrot])===JSON.stringify([b.wylot,b.powrot]);
      if(same&&a.cena>=b.cena)return null;
    }
    return {decyzja:best.action,cena:best.tier.label,trasa:best.comfort,oferta:best.offer};
  }
  const preferences=['LOT bezpośrednio','SAS przez Kopenhagę','SWISS przez Zurych','KLM przez Amsterdam','Lufthansa przez Frankfurt'];
  function directLegs(c,r,now){
    if(r?.profil!==c.id||closed(c,now))return [];
    const legs=[];
    for(const x of r.oferty){
      if(!/\bLOT\b/i.test(x.linia)||!/^https:\/\//.test(x.url))continue;
      for(const key of ['wylot','powrot']){
        const [start,,stops]=x[key];
        if(!stops.length&&(x.linia==='LOT'||x.linia==='LOT Polish Airlines'||x.operatorLOT?.includes(key)))legs.push({kierunek:key,data:start.slice(0,10),sprawdzono:x.sprawdzono,url:x.url});
      }
    }
    const seen=new Set();
    return [...legs,...(r.lotBezposredni||[])].filter(x=>{
      const key=x.kierunek+x.data,age=now-Date.parse(x.sprawdzono);
      const matches=x.kierunek==='wylot'?dates(c).some(d=>d.data===x.data):x.kierunek==='powrot'&&dates(c).some(d=>d.powrot===x.data);
      if(!matches||age<0||!(age<86400000)||!/^https:\/\//.test(x.url)||seen.has(key))return false;
      seen.add(key);
      return true;
    });
  }
  function newDirect(c,r,previous,now=Date.now()){
    const prior=previous?.profil===c.id?directLegs(c,previous,Date.parse(previous.sprawdzono)):[];
    return directLegs(c,r,now).filter(x=>!prior.some(y=>x.data===y.data&&x.kierunek===y.kierunek));
  }
  function priority(row){
    const x=row.offer;
    const routes=[[/\bSAS\b|Scandinavian/i,'CPH'],[/SWISS/i,'ZRH'],[/\bKLM\b/i,'AMS'],[/Lufthansa/i,'FRA']];
    const legs=[x.wylot,x.powrot];
    const hubs=legs.map(([, ,stops])=>{
      if(!stops.length)return 0;
      const i=routes.findIndex(([airline,hub])=>airline.test(x.linia)&&stops.length===1&&stops[0][0]===hub);
      return i<0?5:i+1;
    });
    const direct=hubs.every(n=>n===0);
    return [direct?(/\bLOT\b/i.test(x.linia)?0:1):2,row.weak?2:row.comfort==='Idealna'?0:1,
      legs[0][2].length+legs[1][2].length,Number(+x.wylot[0].slice(11,13)<8),hubs[0]+hubs[1]];
  }
  function byComfort(a,b){
    const other=priority(b);
    return priority(a).map((v,i)=>v-other[i]).find(Boolean)||a.offer.cena-b.offer.cena;
  }
  function compare(rows){
    const live=rows.filter(x=>x.active);
    if(!live.length)return null;
    const cheap=live.sort((a,b)=>a.offer.cena-b.offer.cena||a.priority-b.priority)[0];
    const top=live.sort(byComfort)[0];
    const extra=Math.round((top.offer.cena-cheap.offer.cena)*100)/100;
    const improves=priority(top)[0]<priority(cheap)[0]||priority(top)[1]<priority(cheap)[1]||priority(top)[2]<priority(cheap)[2];
    const verdict=live.length===1?'Tylko jedna wycena':!extra?'Bez dopłaty':top.buy&&improves?'Warto dopłacić':'Nie dopłacaj';
    return {cheap,top,extra,verdict};
  }
  // Warianty LA zawsze poza rankingiem WAW-SFO. Kwoty w PLN za parę.
  function losAngeles(c,r,now=Date.now()){
    const current=rank(c,r,now).filter(o=>o.active);
    const money=n=>Math.round(n*100)/100;
    return dates(c).map(d=>{
      const base=current.find(o=>matches(o.offer,d))?.offer.cena;
      const options=(r.lax||[]).filter(x=>x.data===d.data&&x.powrot===d.powrot&&
        c.la.trasy.includes(x.trasa)&&c.la.cele.includes(x.cel)&&x.dorosli===c.dorosli&&x.waluta==='PLN'&&
        x.podreczny===true&&x.potwierdzono===true&&x.bezpiecznyTransfer===true&&
        x.jedenBiletGlowny===true&&x.opis&&/^https:\/\//.test(x.url)&&
        !closed(c,now)&&now>=Date.parse(x.sprawdzono)&&now-Date.parse(x.sprawdzono)<86400000&&
        [x.bilety,x.lokalne,x.transfery,x.noclegi].every(n=>Number.isFinite(n)&&n>=0)&&x.bilety>0)
        .map(x=>{
          const total=money(x.bilety+x.lokalne+x.transfery+x.noclegi);
          return {...x,total,delta:base?money(total-base):null};
        }).sort((a,b)=>a.total-b.total);
      return {...d,base,options};
    });
  }
  function costLA(x){
    const amounts=[x.bilety,x.lokalne,x.noclegi,x.transfery];
    if(!amounts.every(v=>Number.isFinite(v)&&v>=0)||!x.bilety||!x.lokalne||!x.noclegi)return null;
    return amounts.reduce((sum,n)=>sum+Math.round(n*100),0)/100;
  }
  return {preferred,matches,costLA,losAngeles,dates,savings,preferences,compare,byComfort,newDirect,directLegs,bands,band,closed,rank,assess,alert};
})();
if(typeof module!=='undefined'){
  module.exports=Okazje;
  if(require.main===module){
    const previous=JSON.parse(require('node:fs').readFileSync(0,'utf8'));
    const result=Okazje.alert(require('./profil.json'),require('./raport.json'),previous);
    const c=require('./profil.json'),r=require('./raport.json');
    const match=Okazje.compare(Okazje.rank(c,r));
    const summary=match&&{najtaniej:match.cheap.offer.linia,komfort:match.top.offer.linia,doplata:match.extra,ocena:match.verdict};
    console.log(JSON.stringify({alert:result,la:Okazje.losAngeles(c,r).filter(d=>d.options.length),nowyLOT:Okazje.newDirect(c,r,previous),porownanie:summary,przesuniecie:Okazje.savings(c,Okazje.rank(c,r))},null,2));
  }
}
