'use strict';
const byId = id => document.getElementById(id);
const money = n => new Intl.NumberFormat('pl-PL',{style:'currency',currency:'PLN',minimumFractionDigits:Number.isInteger(n)?0:2}).format(n);
const stamp = date => new Date(date).toLocaleString('pl-PL',{timeZone:'Europe/Warsaw',dateStyle:'short',timeStyle:'short'});
const day = d => d.slice(8,10)+'.'+d.slice(5,7);
const duration = n => Math.floor(n/60)+' h '+(n%60 ? n%60+' min':'');
const fresh = d => Date.now() >= Date.parse(d) && Date.now()-Date.parse(d)<86400000;
const escapeText = text => String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function link(url,label){
  return /^https:\/\//.test(url) ? '<a target="_blank" rel="noopener noreferrer" href="'+escapeText(url)+'">'+escapeText(label)+' ↗</a>' : escapeText(label);
}
function leg([start,end,changes],a,b){
  const at=(d,airport)=>'<div><b>'+airport+' '+d.slice(11,16)+'</b><small>'+day(d)+'</small></div>';
  return '<div class="leg">'+at(start,a)+'<div>'+ (changes.map(([hub,n])=>'<b>'+escapeText(hub)+'</b><small>'+duration(n)+'</small>').join('') || 'Bezpośredni')+'</div>'+at(end,b)+'</div>';
}
function priceGuide(c,best){
  const rows=Okazje.bands(c).map((b,i,all)=>{
    const from=i?money(all[i-1].max):'';
    const range=!i?'Do '+money(b.max):b.max===Infinity?'Powyżej '+from:money(all[i-1].max+0.01)+' - '+money(b.max);
    const chosen=best&&best.tier.max===b.max;
    return '<li class="'+b.tone+(chosen?' chosen':'')+'"><div><b>'+b.label+'</b><small>'+range+'</small></div><span>'+b.action+'</span></li>';
  });
  return '<h2>Progi dla dwóch osób</h2><div class="box thresholds"><ul>'+rows.join('')+'</ul>'+
    '<p class="muted">Alert do '+money(c.cel)+' także przy kompromisie. Powyżej tej kwoty do '+money(c.kup)+' tylko przy trasie idealnej. Wymagamy wyceny u linii z ostatnich 24 godzin, jednego biletu i bagażu podręcznego dla obojga.</p></div>';
}
function card({offer:x,tier,comfort,weak,action,fresh,buy}){
  const tone=!fresh?'wait':buy?'buy':tier.tone==='buy'?'consider':tier.tone;
  return '<article class="offer '+tone+'"><div class="ratings"><span class="price-tag">'+tier.label+' · '+action+'</span>'+
    '<span class="comfort'+(weak?' weak':'')+'">Trasa · '+comfort+'</span></div>'+
    '<div class="row"><h3>'+escapeText(x.linia)+'</h3><strong>'+money(x.cena)+'</strong></div>'+
    '<small>'+escapeText(x.taryfa)+' · 2 osoby w obie strony</small>'+
    leg(x.wylot,'WAW','SFO')+leg(x.powrot,'SFO','WAW')+
    '<p class="foot">'+escapeText(x.kabina)+'</p>'+(x.uwaga?'<p class="'+(weak?'warn':'muted')+'">'+escapeText(x.uwaga)+'</p>':'')+
    '<div class="row foot"><small>Odczyt '+stamp(x.sprawdzono)+'</small>'+link(x.url,'Sprawdź u linii')+'</div></article>';
}
function trend(history){
  const series=history.slice(-30), prices=series.map(x=>x.cena);
  if(series.length<2) return '<p>Trend pojawi się po drugim dniu z wyceną u linii.</p>';
  const lo=Math.min(...prices),hi=Math.max(...prices),delta=prices.at(-1)-prices.at(-2);
  const points=prices.map((x,i)=>[i*294/(prices.length-1)+3,40-36*(x-lo)/(hi-lo||1)].join(',')).join(' ');
  return '<p>Zmiana od poprzedniego odczytu <b>'+(delta>0?'+':'')+money(delta)+'</b></p>'+
    '<svg viewBox="0 0 300 44" role="img" aria-label="Dzienne minima"><polyline stroke="#096872" stroke-width="2" fill="none" points="'+points+'"/></svg>'+
    '<small>'+day(series[0].data)+' - '+day(series.at(-1).data)+' · '+prices.length+' dni z ceną · min. '+money(lo)+'</small>';
}
function probe(q,s,offers,c){
  const p=s.sondy[q.id], date=q.odcinki[0].data;
  const quote=s.wyceny.find(x=>x.zapytanie===q.id&&x.sprawdzono===p?.sprawdzono);
  const match=offers.find(x=>x.wylot[0].startsWith(date));
  const line=!p?(match?'U linii od '+money(match.cena)+' · '+escapeText(match.linia)+' · '+Okazje.band(c,match.cena).label:'Brak bieżącej ceny u linii.'):(fresh(p.sprawdzono)?'':'Archiwalne · ')+stamp(p.sprawdzono)+' · '+
    (quote?'Oba kierunki '+money(quote.cenaWyniku)+' · '+Okazje.band(c,quote.cenaWyniku).label+' · do potwierdzenia':p.cenaWstepnaPara?'Wstępnie '+money(p.cenaWstepnaPara)+' · powrót do sprawdzenia':escapeText(p.opis||p.status));
  return '<article><b>'+day(date)+' - '+day(q.odcinki[1].data)+'</b><div class="links">'+
    link(p?.url||q.google,'Google Flights')+link('https://www.kayak.pl/flights/WAW-SFO/'+date+'/'+q.odcinki[1].data+'/2adults?sort=bestflight_a','KAYAK')+'</div><p>'+line+'</p></article>';
}
function render(c,r,s,live){
  if(c.id!==r.profil||c.id!==s.profil) throw Error('profil');
  byId('termin').textContent='Wylot '+c.wyloty.map(d=>day(d.data)).join(' lub ')+' · Powrót '+day(c.powrot)+' · 2027 · 2 osoby';
  const now=Date.now(),ordered=Okazje.rank(c,r,now);
  const current=ordered.filter(x=>x.fresh),pick=current.find(x=>x.buy)||current[0],best=pick?.offer;
  showTrip(c,best);
  clearTimeout(render.expiry);
  if(current.length){
    const firstExpiry=Math.min(...current.map(x=>Date.parse(x.offer.sprawdzono)+86400000));
    render.expiry=setTimeout(()=>render(c,r,s,live),firstExpiry-now+1);
  }
  const ended=Okazje.closed(c,now);
  const status=ended?'Zakończono':pick?.action||'Brak wyceny';
  const channels=Object.keys(s.rss),ok=channels.filter(x=>s.rss[x]);
  const box=(label,value,note,cls='')=>'<div><p class="label">'+label+'</p><b class="value '+cls+'">'+value+'</b><small>'+note+'</small></div>';
  const note=best?escapeText(best.linia)+' · '+day(best.wylot[0])+' · 2 osoby w obie strony':'Ostatni raport '+stamp(r.sprawdzono);
  const detail=best?pick.tier.label+(best.cena>c.limit?' · '+money(best.cena-c.limit)+' ponad limit':' · '+pick.comfort.toLowerCase()+' trasa'):'Wycena u linii ważna w rankingu przez 24 h';
  byId('panel').innerHTML='<section class="band">'+box('Najlepsza cena u linii',best?money(best.cena):'Brak wyceny',note)+
    box('Próg zakupu',money(c.kup),'Przy idealnej trasie · limit '+money(c.limit))+
    box('Decyzja',status,detail,pick?.buy?'good':best?.cena>c.limit?'warn':'')+'</section>'+
    '<div class="grid"><div><section id="loty"><h2>Oferty przewoźników</h2><p class="muted" style="margin-bottom:12px">Godziny lokalne · jeden bilet · ceny z formularza linii przed zakupem</p>'+
    (current.map(card).join('')||'<p class="box">Nie ma aktualnej pełnej wyceny. Sprawdź oba terminy poniżej.</p>')+
    (current.length<ordered.length?'<details><summary>Wcześniejsze wyceny</summary>'+ordered.filter(x=>!x.fresh).map(card).join('')+'</details>':'')+'</section>'+
    '<section id="tropy"><h2>Poza rankingiem</h2><div class="box"><p class="muted">Kontrola '+stamp(r.sprawdzono)+' · ceny częściowe, odrzucone połączenia i tropy</p>'+
    r.kontrole.map(x=>'<article>'+link(x.url,x.zrodlo)+'<p>'+escapeText(x.opis)+'</p></article>').join('')+'</div></section></div>'+
    '<aside>'+priceGuide(c,pick)+'<h2>Historia ceny</h2><div class="box">'+trend(r.historia)+'</div>'+
    '<h2>Sprawdź terminy</h2><div class="box">'+s.plan.map(q=>probe(q,s,current.map(x=>x.offer),c)).join('')+'<p class="muted foot">Wyniki porównywarek wymagają potwierdzenia u linii.</p></div>'+
    '<h2>Warunki podróży</h2><div class="box"><p>Wylot '+day(c.wyloty[0].data)+' od '+c.wyloty[0].od+':00 lub '+day(c.wyloty[1].data)+' przez cały dzień. Z SFO '+day(c.powrot)+', w Warszawie najpóźniej '+day(c.warszawaDo)+'.</p>'+
    '<p>Klasa ekonomiczna, podręczny dla każdego. Do '+c.maxZmian+' przesiadek po '+c.minPrzesiadka+' min - '+c.maxPrzesiadka/60+' h. Do '+c.maxGodzin+' h w jedną stronę. Bez zmiany lotniska.</p>'+
    '<details><summary>Jak oceniamy wygodę?</summary><p>Idealna trasa ma najwyżej jedną przesiadkę 2-5 h w każdą stronę. Krótsza lub do 6 h jest akceptowalna. Dłuższy postój albo dwie przesiadki to kompromis.</p></details></div>'+
    (c.transport ? '<section id="transport" class="box"><p class="label">Na miejscu · San Francisco</p>'+
      '<div class="row"><h3>'+escapeText(c.transport.samochod)+'</h3><b>Wynajem '+money(c.transport.wynajemPLN)+'</b></div>'+
      '<p class="muted">'+escapeText(c.transport.status)+'. Paliwo, parkingi i opłaty drogowe liczymy osobno.</p>'+
      '<p>Do ustalenia pozostają odbiór i zwrot auta oraz ubezpieczenie kierowców.</p></section>' : '')+
    '</aside></div>'+
    '<section id="monitoring"><h2>Monitoring i promocje</h2><div class="box">'+
    '<p><b>'+(ended?'Monitoring zakończony':'Codziennie o 9:00 czasu polskiego')+'</b> · ostatni raport '+stamp(r.sprawdzono)+'</p>'+
    '<p>'+escapeText(s.ceny.opis)+' Licznik wspólny dla konta '+s.limity.miesiac+' · '+s.limity.miesiacZapytania+' z '+c.serpapi.limitMiesiac+' zapytań.</p>'+
    '<p class="muted">'+(live?'Skan automatyczny':'Zapis ze strony · brak nowszego odczytu skanera')+' · '+stamp(s.sprawdzono)+' · odczytano '+ok.length+' z '+channels.length+' kanałów</p>'+
    '<details><summary>Promocje regionalne i stan źródeł</summary><p>Tropy z ostatnich 14 dni. Mogą dotyczyć innych miast lub dat.</p>'+
    (s.tropy.map(t=>'<p>'+day(t.data)+' · '+link(t.url,t.tytul)+'</p>').join('')||'<p>Brak pasujących wpisów.</p>')+
    '<p class="muted">'+channels.map(x=>escapeText(x)+(s.rss[x]?' ✓':' (brak danych)')).join(' · ')+'</p></details></div></section>';
}
async function load(path){
  const response=await fetch(path,{cache:'no-store',signal:AbortSignal.timeout(8000)});
  if(!response.ok) throw Error('odczyt');
  return response.json();
}
async function refresh(){
  const c=await load('profil.json');
  showTrip(c,null);
  const [r,s]=await Promise.all(['raport.json','skan.json'].map(load));
  render(c,r,s,false);
  try{
    const newer=await load('https://raw.githubusercontent.com/6b7kq8bpkr-del/Madeira-interactive/sfo-monitor-data/skan.json');
    if(newer.profil===c.id && Date.parse(newer.sprawdzono)>=Date.parse(s.sprawdzono)) render(c,r,newer,true);
  }catch{ /* Pokazano lokalny zapis z datą. */ }
}
refresh().catch(()=>{
  if(!byId('plan')) byId('podroz').textContent='Nie udało się odczytać planu. Odśwież stronę.';
  byId('panel').textContent='Nie można połączyć danych raportu. Odśwież stronę za chwilę.';
}).finally(()=>{
  const target=document.getElementById(location.hash.slice(1));
  if(target) target.scrollIntoView({behavior:'instant'});
});
