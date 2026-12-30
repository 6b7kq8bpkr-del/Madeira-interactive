'use strict';
const $ = id => document.getElementById(id);
const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const money = value => {
  const cents = Math.round(value*100);
  return (cents/100).toLocaleString('pl-PL',{minimumFractionDigits:cents%100?2:0,maximumFractionDigits:2})+' zł';
};
const stamp = date => new Date(date).toLocaleString('pl-PL',{timeZone:'Europe/Warsaw',dateStyle:'short',timeStyle:'short'});
const day = d => d.slice(8,10)+'.'+d.slice(5,7);
const dateLabel = d => new Date(d.slice(0,10)+'T12:00Z').toLocaleDateString('pl-PL',{day:'numeric',month:'short',timeZone:'UTC'});
const duration = n => [Math.floor(n/60)?Math.floor(n/60)+' h':'',n%60?n%60+' min':''].filter(Boolean).join(' ');
const DAY = 86400000;
const fresh = d => Date.now() >= Date.parse(d) && Date.now()-Date.parse(d)<DAY;
function link(url,label,cls=''){
  return /^https:\/\//.test(url) ? '<a target="_blank" rel="noopener noreferrer" class="'+cls+'" href="'+esc(url)+'">'+esc(label)+icon('open')+'</a>' : esc(label);
}
const zones={WAW:'Europe/Warsaw',SFO:'America/Los_Angeles'};
function instant(local,airport){
  // Rozkład podaje czas ścienny na każdym lotnisku. Strefa zmienia się w trakcie wyjazdu.
  const clock=Date.parse(local.slice(0,16)+'Z');
  const fmt=new Intl.DateTimeFormat('sv-SE',{timeZone:zones[airport],dateStyle:'short',timeStyle:'short'});
  let utc=clock;
  for(let i=0;i<2;i++) utc+=clock-Date.parse(fmt.format(utc).replace(' ','T')+'Z');
  return utc;
}
function minutes([start,end],from,to){
  return (instant(end,to)-instant(start,from))/60000;
}
const total = x => minutes(x.wylot,'WAW','SFO')+minutes(x.powrot,'SFO','WAW');
function preliminary(d){
  const report=state.r.wstepne?.find(x=>x.data===d.data&&x.powrot===d.powrot&&fresh(x.sprawdzono));
  const scan=state.scan;
  const query=scan?.plan.find(q=>q.odcinki[0].data===d.data&&q.odcinki[1].data===d.powrot);
  const probe=query&&scan.sondy[query.id];
  if(!probe?.cenaWstepnaPara||!fresh(probe.sprawdzono)||report&&Date.parse(report.sprawdzono)>=Date.parse(probe.sprawdzono))return report;
  const legs=probe.warianty?.[0]?.odcinki||[];
  return {cena:probe.cenaWstepnaPara,zrodlo:legs[0]?.linia||'Google Flights',przylot:legs.at(-1)?.przylotLokalny?.slice(0,10),sprawdzono:probe.sprawdzono};
}
function decision(c,active){
  const best=active[0],pick=Okazje.preferred(active)||best;
  if(!best){
    const dates=Okazje.dates(c);
    const d=dates.find(row=>row.key===selected)||dates[0];
    const hint=preliminary(d);
    if(hint&&!Okazje.closed(c,Date.now()))return '<h2>Wstępnie '+money(hint.cena)+' za parę</h2><p>'+day(d.data)+' - '+day(d.powrot)+' · '+esc(hint.zrodlo)+' · '+stamp(hint.sprawdzono)+'</p><p>Do potwierdzenia u linii pozostają powrót, bagaż i cena końcowa.</p><a href="#compare">Sprawdź połączenie →</a>';
    return '<h2>'+(Okazje.closed(c,Date.now())?'Monitoring zakończony':'Brak wyceny'+(selected?' na '+selected.split('/').map(dateLabel).join(' - '):''))+'</h2><p>Do porównania trafiają pełne ceny u linii z ostatnich 24 godzin.</p><a href="#compare">Sprawdź wszystkie terminy →</a>';
  }
  const x=pick.offer;
  const gap=x.cena-c.limit;
  const label=pick.buy?pick.action:gap>0?'Poczekaj':pick.action;
  return '<div class="verdict '+(pick.buy?'buy':'')+'">'+icon('clock')+label+'</div>'+
    '<p>Za 2 osoby w obie strony</p>'+
    '<strong>'+money(x.cena)+'</strong><div>'+esc(x.linia)+' · '+dateLabel(x.wylot[0])+' - '+dateLabel(x.powrot[0])+'</div>'+
    '<a href="'+(pick!==best?'#loty':'#rules')+'">'+(pick!==best?'Najtańsza za '+money(best.offer.cena)+' · inny wariant':
      gap>0?money(gap)+' ponad limit '+money(c.limit):pick.tier.label+' · '+(pick.weak?'kompromis':pick.comfort.toLowerCase()+' trasa'))+' →</a>';
}
function chart(history){
  const series=history.slice(-30);
  const title='<h2>'+icon('trend')+'Historia cen</h2>';
  if(series.length<2) return title+'<p>'+(series.length?'Ostatnia cena za parę · '+money(series[0].cena)+' ('+day(series[0].data)+'). ':'')+'Wykres pojawi się po dwóch dniach z potwierdzoną ceną.</p>';
  const last=series.at(-1),first=series[0];
  const prices=series.map(x=>x.cena);
  const delta=last.cena-series.at(-2).cena;
  const lo=Math.floor(Math.min(...prices)),hi=Math.max(lo+1,Math.ceil(Math.max(...prices)));
  const date=d=>Date.parse(d.data);
  const span=date(last)-date(first)||DAY;
  const px=d=>85+394*(date(d)-date(first))/span;
  const py=d=>78-62*(d.cena-lo)/(hi-lo);
  const grid=[hi,lo].map((n,i)=>'<text x="0" y="'+(20+62*i)+'">'+money(n)+'</text><path d="M85 '+(16+62*i)+'h394" stroke="#dee6f2"/>').join('');
  let tick=-Infinity;
  const marks=series.map((d,i)=>{
    const x=px(d),y=py(d),p=series[i-1];
    const label=(x-tick>=68&&px(last)-x>=68)||d===last;
    if(label)tick=x;
    return (p?'<path stroke="#265bec" stroke-width="2.7" '+(date(d)-date(p)>DAY?'stroke-dasharray="5 6" ':'')+'d="M'+px(p)+' '+py(p)+'L'+x+' '+y+'"/>':'')+
      '<circle cx="'+x+'" cy="'+y+'" r="'+(d===last?5:3.5)+'" fill="white" stroke="#265bec" stroke-width="2.8"><title>'+day(d.data)+' · '+money(d.cena)+'</title></circle>'+
      (label?'<text text-anchor="middle" x="'+x+'" y="106">'+dateLabel(d.data)+'</text>':'');
  }).join('');
  const gaps=span>(series.length-1)*DAY;
  return '<div class="title">'+title+'<b class="delta '+(delta<0?'lower':'')+'">'+(delta>0?'+':'')+money(delta)+' od '+day(series.at(-2).data)+'</b></div>'+
    '<p class="muted">Dzienne minima za parę · wszystkie terminy · '+series.length+' '+(series.length<5?'odczyty':'odczytów')+'</p>'+
    '<svg class="plot" viewBox="0 0 505 115" role="img" aria-label="Cena od '+money(first.cena)+' do '+money(last.cena)+'"><g>'+grid+marks+'</g></svg>'+
    '<details><summary>Wszystkie odczyty '+icon('down')+'</summary><div class="scroll"><table><thead><tr><th>Data</th><th>Za parę</th><th>Zmiana</th></tr></thead><tbody>'+
    history.map((d,i)=>'<tr><td>'+day(d.data)+'.'+d.data.slice(0,4)+'</td><td>'+money(d.cena)+'</td><td>'+(i?money(d.cena-history[i-1].cena):'-')+'</td></tr>').reverse().join('')+
    '</tbody></table></div></details><small>'+(gaps?'Linia przerywana oznacza przerwę w pomiarach.':'Minimum na wykresie · '+money(Math.min(...prices)))+'</small>';
}
function leg(data,from,to){
  const [a,b,stops]=data;
  const at=(d,airport)=>'<div><b>'+d.slice(11,16)+'</b><small>'+airport+' · '+day(d)+'</small></div>';
  const via=stops.map(([hub,n])=>esc(hub)+' '+duration(n)).join(' / ')||'Bezpośrednio';
  return '<div class="leg">'+at(a,from)+'<div class="path">'+duration(minutes(data,from,to))+'<div>'+icon('plane')+'</div><small>'+via+'</small></div>'+at(b,to)+'</div>';
}
function advantage(x,base){
  if(!base||base===x)return '';
  const ahead=(instant(base.wylot[1],'SFO')-instant(x.wylot[1],'SFO'))/60000;
  const saved=total(base)-total(x);
  const benefits=[];
  if(ahead>0&&base.wylot[0].slice(0,10)===x.wylot[0].slice(0,10))benefits.push('w SFO '+duration(ahead)+' wcześniej');
  if(saved>0)benefits.push('łącznie '+duration(saved)+' krócej w podróży');
  return benefits.length?'<p class="saving">W porównaniu z '+esc(base.linia)+' · '+benefits.join(' · ')+'</p>':'';
}
function card({offer:x,tier,comfort,buy,action,active},base){
  const min=base?.cena;
  const diff=Math.round((x.cena-min)*100)/100;
  const label=diff>0?'Dopłata '+money(diff):'Najtańsza';
  return '<article class="offer box"><div class="carrier"><h3>'+esc(x.linia)+'</h3><span class="comfort">'+(comfort==='Kompromis'?comfort:comfort+' trasa')+'</span><small>'+esc(x.taryfa)+'</small></div>'+
    '<div class="legs">'+leg(x.wylot,'WAW','SFO')+leg(x.powrot,'SFO','WAW')+'</div>'+
    '<div class="cost"><small class="price-tag '+(buy?'lower':'')+'">'+tier.label+' · '+action+'</small><strong>'+money(x.cena)+'</strong>'+
    '<small>'+(active?label:stamp(x.sprawdzono))+'</small>'+link(x.url,'Sprawdź u linii','btn')+'</div>'+
    advantage(x,base)+'<details><summary><span>'+icon('bag')+(x.podreczny?'Podręczny w cenie':'Sprawdź bagaż')+'</span><span>Loty i bagaż '+icon('down')+'</span></summary>'+
    '<p>'+esc(x.kabina)+'</p><p>'+esc(x.uwaga||'')+'</p><p class="muted">'+(x.jedenBilet?'Jeden bilet na osobę · ':'')+'Średnio '+money(x.cena/x.dorosli)+' na osobę · Łącznie w podróży '+duration(total(x))+' · Odczyt '+stamp(x.sprawdzono)+'</p></details></article>';
}
let selected='',state,expiry;
function comfortPanel(c,r,rows){
  const match=Okazje.compare(rows);
  const pair=Okazje.dates(c).find(d=>d.key===selected);
  const direct=Okazje.directLegs(c,r,Date.now()).filter(x=>!pair||x.data===(x.kierunek==='wylot'?pair.data:pair.powrot));
  const status=direct.length?'LOT bezpośrednio · '+direct.map(x=>link(x.url,(x.kierunek==='wylot'?'WAW → SFO ':'SFO → WAW ')+day(x.data))).join(' · '):'Bezpośredni LOT · brak aktualnego potwierdzenia';
  const info='<details><summary>'+(direct.length?'LOT bezpośrednio · sprawdź terminy':status)+icon('down')+'</summary>'+
    (direct.length?'<p>'+status+'</p>':'')+'<p>Alert dla każdego kierunku niezależnie od ceny. Sam rejs nie gwarantuje pełnej oferty.</p><p>'+Okazje.preferences.join(' → ')+'. Po lotach bezpośrednich liczy się wygoda przesiadek, ich liczba i wylot od 8:00. Przy podobnym rozkładzie decydują linie i cena.</p><p>Dopłatę polecamy tylko przy spełnieniu warunków zakupu i poprawie klasy trasy lub mniejszej liczbie przesiadek.</p></details>';
  if(!match)return info;
  const {cheap,top,extra,verdict}=match;
  const item=(title,{offer:x,comfort})=>'<div><small>'+title+'</small><b>'+esc(x.linia)+' · '+money(x.cena)+'</b><small>'+day(x.wylot[0])+' · '+x.wylot[0].slice(11,16)+' · '+comfort+'</small></div>';
  const why=rows.length===1?'Brak drugiej oferty do porównania.':!extra?'Najwygodniejsza trasa jest też najtańsza.':top.offer.cena>c.limit?'Cena przekracza limit o '+money(top.offer.cena-c.limit)+'.':!top.buy?'Cena poza progiem zakupu dla tej trasy.':'Przesiadki: '+[cheap,top].map(({offer:x})=>x.wylot[2].length+x.powrot[2].length).join(' → ')+' · '+cheap.comfort+' → '+top.comfort;
  return '<div class="choices">'+item('Najtańszy lot',cheap)+item('Najwygodniejszy lot',top)+'<div><small>Dopłata za komfort dla dwojga</small><b>'+verdict+(extra?' · '+money(extra):'')+'</b><small>'+why+'</small></div></div>'+info;
}
function renderLA(c,r){
  const all=Okazje.losAngeles(c,r);
  const target=selected||$('laDate').value||r.kosztLA?.[0]?.data;
  const pair=all.find(d=>d.key===target)||all.find(d=>d.base)||all[0];
  $('laDate').innerHTML=all.map(d=>'<option value="'+d.key+'">'+day(d.data)+' - '+day(d.powrot)+'</option>').join('');
  $('laDate').value=pair.key;
  updateLA();
}
function updateLA(){
  const {c,r}=state;
  const pair=Okazje.losAngeles(c,r).find(d=>d.key===$('laDate').value);
  const paths=['Warszawa - LA - Warszawa','Przylot do SF, powrót z LA','Przylot do LA, powrót z SF'];
  const budget=Math.min(c.limit,pair.base??Infinity);
  $('laBase').textContent=(pair.base?'San Francisco w tym terminie · '+money(pair.base):'Brak pełnej wyceny SFO na ten termin')+' · limit '+money(c.limit)+' za parę';
  const estimates=(r.kosztLA||[]).filter(x=>x.data===pair.data&&x.powrot===pair.powrot);
  $('laEstimate').innerHTML=estimates.map(x=>{
    const total=Okazje.costLA(x);
    if(total===null)return '';
    const delta=pair.base?Math.round((total-pair.base)*100)/100:null;
    return '<article><div class="title"><h3>'+esc(x.tytul)+'</h3><b>ok. '+money(Math.round(total))+'</b></div>'+
      '<small>'+(fresh(x.sprawdzono)?'Szacunek':'Archiwalny szacunek')+' za parę · '+stamp(x.sprawdzono)+
      (delta===null||!fresh(x.sprawdzono)?'':' · '+money(Math.abs(delta))+(delta>0?' więcej':' mniej')+' niż SFO')+'</small>'+
      '<p>'+esc(x.loty)+'</p><p>'+esc(x.krajowe)+'</p>'+
      '<p>Bilety główne <b>'+money(x.bilety)+'</b> · loty lokalne <b>'+money(x.lokalne)+'</b> · dwie noce <b>'+money(x.noclegi)+'</b> · transport w LA <b>'+money(x.transfery)+'</b></p>'+
      '<p>'+esc(x.opis)+'</p><p>'+x.zrodla.map(z=>link(z.url,z.nazwa)).join(' · ')+'</p></article>';
  }).join('')+(estimates.length?'<p class="muted">'+esc(r.zalozeniaLA)+'</p>':'');
  $('laOptions').innerHTML=c.la.cele.map((mode,i)=>{
    const rows=pair.options.filter(o=>o.cel===mode);
    if(i&&estimates.length&&!rows.length)return '';
    return '<article><h3>'+(i?'Dwa dni w Los Angeles':'LAX jako tańsze lotnisko')+'</h3><p>'+(i?'Zwrot auta w SF, lot do LA, dwie noce i powrót z LAX. Pobyt w ramach tych samych dat.':'W cenie uwzględniamy dojazd do SF i ewentualny powrót do LAX. Auto zostaje w SF.')+'</p>'+
      (rows.map(x=>'<details><summary>'+paths[c.la.trasy.indexOf(x.trasa)]+' · '+money(x.total)+icon('down')+'</summary><p>'+esc(x.opis)+'</p><p>Bilety '+money(x.bilety)+' · lokalne '+money(x.lokalne)+' · transfery '+money(x.transfery)+' · noclegi '+money(x.noclegi)+'</p><p>'+(x.delta===null?'Brak porównania z SF':x.delta===0?'Jak w SF':money(Math.abs(x.delta))+(x.delta>0?' drożej':' taniej')+' niż SF')+' · '+(x.total>c.limit?'ponad limit':'w limicie')+'</p>'+link(x.url,'Źródło')+' · '+stamp(x.sprawdzono)+'</details>').join('')||'<small>Brak pełnej wyceny z ostatnich 24 h.</small>')+'</article>';
  }).join('');
  const input=$('laExtra');
  const extra=input.valueAsNumber;
  $('laResult').textContent=!input.validity.valid?'Wpisz poprawną kwotę.':!Number.isFinite(extra)?'Wpisz łączną kwotę za parę, aby obliczyć maksymalną cenę biletów.':extra>=budget?'Dodatki wyczerpują budżet.':'Bilety główne maks. '+money(budget-extra)+(pair.base?' przy zachowaniu limitu i kosztu nie wyższego niż SFO.':' w ramach limitu. Brak ceny SFO do porównania.');
  $('laLink').innerHTML=link('https://www.kayak.pl/flights/WAW-LAX/'+pair.data+'/'+pair.powrot+'/2adults?sort=bestflight_a','Sprawdź WAW - LAX')+' · '+link('https://www.lot.com/pl/pl','LOT · podróż wieloodcinkowa');
}
$('laDate').onchange=updateLA;
$('laExtra').oninput=updateLA;
function showOffers(){
  const {c,r}=state;
  renderLA(c,r);
  const ranked=Okazje.rank(c,r);
  const active=ranked.filter(x=>x.active);
  const currentPair=Okazje.dates(c).find(d=>d.key===selected);
  const inRange=x=>!currentPair||Okazje.matches(x.offer,currentPair);
  const archived=ranked.filter(x=>!x.active&&inRange(x));
  clearTimeout(expiry);
  const timestamps=[...Okazje.dates(c).map(d=>preliminary(d)?.sprawdzono),r.sprawdzono,...(r.kosztLA||[]).map(x=>x.sprawdzono),...(r.lax||[]).map(x=>x.sprawdzono),...active.map(x=>x.offer.sprawdzono),state.scan?.sprawdzono].filter(fresh);
  const deadlines=timestamps.map(t=>Date.parse(t)+DAY);
  if(!Okazje.closed(c,Date.now())){
    const close=instant(c.koniec+'T23:59','WAW')+60000;
    if(close-Date.now()<=DAY)deadlines.push(close);
  }
  if(deadlines.length)expiry=setTimeout(()=>{showOffers();showScanner()},Math.min(...deadlines)-Date.now()+10);
  $('time').textContent=(fresh(r.sprawdzono)?'Raport ':'Starszy raport ')+stamp(r.sprawdzono);
  $('time').classList.toggle('old',!fresh(r.sprawdzono));
  const {early,diff,worth}=Okazje.savings(c,active);
  const message=diff===null?'Do porównania potrzeba pełnej wyceny z obu miesięcy.':diff<0?'Listopad tańszy o '+money(-diff):diff===0?'Ceny są takie same.':'Październik tańszy o '+money(diff)+(worth?' · warto przesunąć wyjazd':early.cena>c.limit?' · nadal powyżej limitu':' · poniżej progu oszczędności');
  $('dates').innerHTML='<h2>Terminy według priorytetu</h2><p>6-13 listopada · urlop 8, 9, 10 i 12 listopada. '+message+'</p><div class="dates">'+Okazje.dates(c).map(d=>{
    const row=active.find(x=>Okazje.matches(x.offer,d));
    const hint=preliminary(d);
    const info=row?esc(row.offer.linia)+' · '+(!row.offer.wylot[2].length&&!row.offer.powrot[2].length?'bezpośrednio':row.comfort):hint?'Wstępnie · '+esc(hint.zrodlo):'Sprawdź źródła';
    const arrival=row?.offer.wylot[1].slice(0,10)||hint?.przylot||d.data;
    const nights=(Date.parse(d.powrot)-Date.parse(arrival))/DAY;
    return '<button data-date="'+d.key+'" aria-pressed="'+(selected===d.key)+'">'+d.priority+'. '+day(d.data)+' - '+day(d.powrot)+(d.od?' od 16:00':'')+'<small>'+d.leave.length+' dni urlopu · '+nights+' nocy</small><b>'+(row?money(row.offer.cena):hint?'~ '+money(hint.cena):'Brak wyceny')+'</b><small>'+info+'</small></button>';
  }).join('')+'</div><small>Urlop od poniedziałku do piątku do dnia powrotu do Polski włącznie, bez 1 i 11 listopada. Dla 4.11 liczymy cały dzień. Przy braku godziny przylotu zakładamy przylot w dniu wylotu. Kwoty wstępne są poza rankingiem.</small>';
  const matching=active.filter(inRange);
  $('decision').innerHTML=decision(c,matching);
  $('comfort').innerHTML=comfortPanel(c,r,matching);
  const rows=matching.slice();
  const order=$('sort').value;
  if(order==='comfort')rows.sort(Okazje.byComfort);
  if(order==='time')rows.sort((a,b)=>total(a.offer)-total(b.offer));
  if(order==='arrival')rows.sort((a,b)=>a.offer.wylot[1].slice(11).localeCompare(b.offer.wylot[1].slice(11)));
  $('count').textContent=rows.length;
  $('sort').disabled=rows.length<2;
  for(const button of $('filters').children)button.setAttribute('aria-pressed',String(button.dataset.date===selected));
  const noResults='<div class="box empty"><h3>Brak pełnej wyceny '+(selected?'na '+selected.split('/').map(dateLabel).join(' - '):'u linii')+'</h3><p>Nie potwierdzono aktualnej ceny w obie strony z podręcznym dla dwojga.</p>'+
    (selected?'<button id="why">Sprawdź wyniki dla '+selected.split('/').map(dateLabel).join(' - ')+' →</button>':'<a href="#compare">Otwórz wyszukiwarki →</a>')+'</div>';
  $('offers').innerHTML=(rows.map(x=>card(x,matching[0].offer)).join('')||noResults)+
    (archived.length?'<details class="archive"><summary>Poza rankingiem · '+archived.length+icon('down')+'</summary>'+archived.map(x=>card(x)).join('')+'</details>':'');
  if($('why'))$('why').onclick=()=>{
    $('query').value=day(selected).replace(/^0/,'');
    showChecks(true);
    location.hash='tropy';
  };
  $('rules').innerHTML=rules(c,matching[0]);
}
function rules(c,top){
  return '<h2>Kiedy kupić?</h2><p class="muted">Za 2 osoby w obie strony</p><ul>'+
    Okazje.bands(c).map((b,i,list)=>'<li class="'+b.tone+(top?.tier.max===b.max?' chosen':'')+'">'+b.label+
      '<b>'+(b.max===Infinity?'ponad '+money(list[i-1].max):'do '+money(b.max))+'</b></li>').join('')+'</ul>'+
    '<p>Alert do <b>'+money(c.cel)+'</b> także przy kompromisie. Do <b>'+money(c.kup)+'</b> tylko przy idealnej trasie.</p>'+
    '<details><summary>Warunki i przesiadki '+icon('down')+'</summary><p>Jeden bilet na osobę, ekonomiczna z podręcznym. Maks. '+c.maxGodzin+' h w każdą stronę, do '+c.maxZmian+' przesiadek po '+duration(c.minPrzesiadka)+' - '+duration(c.maxPrzesiadka)+', bez zmiany lotniska.</p>'+
    '<p>Idealna trasa to lot bezpośredni lub jedna przesiadka po 2-5 h w każdym kierunku. Krótszy postój albo do 6 h jest akceptowalny. Dłuższy lub dwie przesiadki to kompromis.</p>'+
    '<p>Alert wymaga wyceny u linii z ostatnich 24 godzin. Cena powyżej '+money(c.limit)+' przekracza limit.</p></details>';
}
function showChecks(expanded=false){
  const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l');
  const term=fold($('query').value.trim());
  const dateQuery=/^0?([1-9])\.11$/.exec(term);
  const match=dateQuery?new RegExp('(^|[^0-9])0?'+dateQuery[1]+'[.]11(?![0-9])'):null;
  const rows=state.r.kontrole.filter(x=>{
    const text=fold(x.zrodlo+' '+x.opis);
    return match?match.test(text):text.includes(term);
  });
  $('checksInfo').textContent='Wyniki kontroli: '+rows.length+' z '+state.r.kontrole.length+' · '+stamp(state.r.sprawdzono)+'. Ceny pośredników i kody z forów wymagają potwierdzenia u linii.';
  $('checks').innerHTML=rows.length?rows.slice(0,expanded?rows.length:4).map(x=>'<article>'+link(x.url,x.zrodlo)+'<p>'+esc(x.opis)+'</p></article>').join(''):'<p>Brak wyników. Spróbuj innej nazwy lub wyczyść wyszukiwanie.</p>';
  $('more').hidden=rows.length<=4;
  $('more').textContent=expanded?'Pokaż mniej ↑':'Pokaż wszystkie ('+rows.length+') ↓';
  $('more').onclick=()=>{showChecks(!expanded);if(expanded)$('tropy').scrollIntoView()};
}
function showDublin(){
  const q=state.scan?.dublin || state.r.dublin;
  const feeder=state.r.kontrole.find(x=>x.typ==='lcj-dub');
  const complete=q?.trasy?.length===2;
  const price=q?.cena;
  const fresh=q && Math.abs(Date.now()-Date.parse(q.sprawdzono))<86400000;
  const leg=x=>esc(x.rejs||x.linia)+' · '+esc(x.z)+' '+esc(x.wylotLokalny)+' → '+esc(x.do)+' '+esc(x.przylotLokalny);
  $('dublin').innerHTML='<h2>Łódź przez Dublin · 6-13 listopada 2027</h2>'+
    '<p><strong>Dublin - San Francisco bez przesiadek · '+(price?money(price)+(complete?' za parę w obie strony':' · wstępnie, bez wyboru powrotu'):'brak wyceny')+'</strong></p>'+
    (q?'<p>'+(fresh?'':'Archiwum · ')+stamp(q.sprawdzono)+' · Google Flights · 2 osoby, filtr 2 bagaży podręcznych. '+
    (price?'Cena i bagaż do potwierdzenia u linii.':esc(q.blad||'Brak zgodnej oferty')+'. Dostępność do ponownej kontroli.')+'</p>':'')+
    (q?.trasy||[]).map(x=>'<p>'+leg(x)+'</p>').join('')+
    (complete&&fresh?'<p>'+(price<state.c.limit?'Na doloty i dodatki zostaje '+money(state.c.limit-price):'Sam lot z Dublina wyczerpuje budżet.')+'</p>':'')+
    '<p><strong>Łódź - Dublin · 6 i 14 listopada</strong> '+esc(feeder?.opis||'Doloty do sprawdzenia.')+'</p>'+
    '<p class="muted">Osobne bilety. Do ceny z Dublina dolicz doloty z podręcznym, transfery i ewentualny nocleg. Codzienna kontrola także bez dostępnych dolotów.</p>';
}
function showScanner(){
  showDublin();
  const {c,scan:s,live}=state;
  $('compare').innerHTML='<h2>Sprawdź samodzielnie</h2>'+Okazje.dates(c).map(d=>{
    const q=s?.plan.find(q=>q.odcinki[0].data===d.data&&q.odcinki[1].data===d.powrot);
    const p=q&&s.sondy[q.id];
    const quote=p&&s.wyceny.find(x=>x.zapytanie===q.id&&x.sprawdzono===p.sprawdzono);
    const price=quote?.cenaWyniku||p?.cenaWstepnaPara;
    const google='https://www.google.com/travel/flights?curr=PLN&hl=pl&q='+encodeURIComponent('Flights from WAW to SFO on '+d.data+' returning '+d.powrot+' for 2 adults economy');
    return '<article><b>'+day(d.data)+' - '+day(d.powrot)+(d.od?' · wylot od '+d.od+':00':' · dowolna godzina')+'</b>'+
      '<div>'+link(q?.google||google,'Google Flights')+link('https://www.kayak.pl/flights/WAW-SFO/'+d.data+'/'+d.powrot+'/2adults?sort=bestflight_a','KAYAK')+'</div>'+
      (p?'<small>'+(fresh(p.sprawdzono)?'':'Archiwum · ')+(price?'Wstępnie '+money(price)+' za parę':esc(p.opis||p.status))+' · '+stamp(p.sprawdzono)+'</small>':'')+'</article>';
  }).join('')+'<p class="muted">Sprawdź daty, powrót i bagaż dla obu osób. Wyniki porównywarek są poza rankingiem.</p>';
  const when=Okazje.closed(c,Date.now())?'Monitoring zakończony':'Raport codziennie o 9:00 czasu polskiego';
  const feeds=Object.entries(s?.rss||{});
  $('monitoring').innerHTML='<h2>Monitoring lotów</h2><p>'+when+' · ostatni raport '+stamp(state.r.sprawdzono)+'</p>'+
    (s?'<details><summary>'+(live?'Odczyt skanera':'Zapis lokalny')+' · '+stamp(s.sprawdzono)+' · źródła promocji '+feeds.filter(([,ok])=>ok).length+'/'+feeds.length+icon('down')+'</summary>'+
    '<p>'+feeds.map(([name,ok])=>esc(name)+(ok?' ✓':' (brak danych)')).join(' · ')+'</p>'+
    '<p>Wpisy mogą dotyczyć innych miast lub dat.</p>'+
    (s.tropy.map(t=>'<p>'+day(t.data)+' · '+link(t.url,t.tytul)+'</p>').join('')||'<p>Brak pasujących wpisów.</p>')+
    '<p class="muted">Wykorzystanie limitu z dnia '+day(s.sprawdzono)+' · '+s.limity.miesiacZapytania+' z '+c.serpapi.limitMiesiac+' zapytań w miesiącu.</p></details>':'<p>Brak danych skanera. Spróbuj odświeżyć stronę.</p>');
}
function showNovember(){
  const {c,r}=state, batch=r.listopad, panel=$('november');
  panel.hidden=!batch?.rows?.length;
  if(panel.hidden)return;
  const rows=batch.rows;
  const cost=x=>x.oferta?.cena||x.razem||x.cena;
  const ordered=[...rows].sort((a,b)=>(cost(a)||Infinity)-(cost(b)||Infinity));
  const lead=ordered[0];
  const period=x=>day(x.data)+' - '+day(x.powrot);
  const airport=legs=>legs?.length===1?'bezpośrednio':legs?.slice(0,-1).map(l=>l.do).join(', ');
  const hours=legs=>legs&&legs[0].wylotLokalny.slice(11,16)+' - '+legs.at(-1).przylotLokalny.slice(11,16)+(legs[0].wylotLokalny.slice(0,10)!==legs.at(-1).przylotLokalny.slice(0,10)?' (+1)':'');
  const card=x=>{
    const warszawaDo=x.powrotLot?.at(-1)?.przylotLokalny.slice(0,10)||new Date(Date.parse(x.powrot)+86400000).toISOString().slice(0,10);
    const d=Okazje.dates({...c,dodatkowe:[{...x,warszawaDo}],wyloty:[],wczesniej:[]})[0];
    const url='https://www.google.com/travel/flights?hl=pl&curr=PLN&q='+encodeURIComponent('Flights from WAW to SFO on '+x.data+' returning '+x.powrot+' for 2 adults economy');
    return '<article><a href="'+url+'" target="_blank" rel="noopener">'+period(x)+' ↗</a><b>'+(cost(x)?money(cost(x)):'Brak wyceny')+'</b><small>'+d.leave.length+' dni urlopu'+(x.od?' · od 16:00':'')+'</small><small>'+esc(x.blad||[x.wylot[0].linia,airport(x.wylot)].filter(Boolean).join(' · '))+'</small>'+(x.wylot?'<small>Wylot '+hours(x.wylot)+'</small>':'')+(x.powrotLot?'<small>Powrót '+hours(x.powrotLot)+' · '+esc(airport(x.powrotLot))+'</small>':'')+'<small>'+(x.oferta?'Oferta w Google Flights':x.razem?'Sprawdzono oba kierunki':x.cena?'Powrót do sprawdzenia':'')+'</small></article>';
  };
  panel.innerHTML='<details><summary>Listopad 2027 · '+rows.length+' terminów'+(cost(lead)?' · od '+money(cost(lead))+' za parę ('+period(lead)+')':'')+'</summary><p>Jednorazowy przegląd z '+esc(batch.date)+'. Kwoty wstępne za dwie osoby w obie strony. Filtr dwóch bagaży podręcznych. Urlop zakłada powrót do Polski następnego dnia. Przed zakupem sprawdź taryfę u linii.</p><div class="dates">'+ordered.map(card).join('')+'</div></details>';
}
function render(){
  showNovember();
  const {c,r}=state;
  $('route').innerHTML='<span>'+icon('calendar')+'Priorytet 6-13 listopada 2027 · 8 terminów</span>'+
    '<span>'+icon('users')+c.dorosli+' osoby</span><span>'+icon('bag')+'Podręczny</span><span>Jeden bilet na osobę</span>';
  $('historia').innerHTML=chart(r.historia);
  $('filters').innerHTML='<button data-date="">Wszystkie</button>'+Okazje.dates(c).map(d=>'<button data-date="'+d.key+'">'+day(d.data)+' - '+day(d.powrot)+(d.od?' od '+d.od+':00':'')+'</button>').join('');
  showOffers();
  showChecks();
  showScanner();
  $('panel').hidden=false;
}
$('dates').onclick=e=>{
  const button=e.target.closest('button');
  if(!button)return;
  selected=button.dataset.date;
  showOffers();
  $('loty').scrollIntoView();
};
$('filters').onclick=e=>{
  if(e.target.dataset.date===undefined)return;
  selected=e.target.dataset.date;
  showOffers();
};
$('query').oninput=()=>showChecks(true);
$('sort').onchange=showOffers;
async function load(path){
  const response=await fetch(path,{cache:'no-store',signal:AbortSignal.timeout(8000)});
  if(!response.ok) throw Error('odczyt');
  return response.json();
}
function usable(s,c){
  return s?.profil===c.id&&Number.isFinite(Date.parse(s.sprawdzono))&&Array.isArray(s.plan)&&s.sondy&&Array.isArray(s.wyceny)&&Array.isArray(s.tropy)&&s.limity;
}
async function refresh(){
  $('reload').disabled=true;
  const initial=!state;
  try{
    const [c,r,s]=await Promise.all([load('profil.json'),load('raport.json'),load('skan.json').catch(()=>null)]);
    if(c.id!==r.profil)throw Error('profil');
    const keep=state?.live&&usable(state.scan,c)&&(!usable(s,c)||Date.parse(state.scan.sprawdzono)>=Date.parse(s.sprawdzono));
    state={c,r,scan:keep?state.scan:usable(s,c)?s:null,live:false};
    render();
    $('notice').textContent='';
    if(initial&&location.hash) $(location.hash.slice(1))?.scrollIntoView();
    try{
      const latest=await load('https://raw.githubusercontent.com/6b7kq8bpkr-del/Madeira-interactive/sfo-monitor-data/skan.json');
      if(usable(latest,c)&&(!state.scan||Date.parse(latest.sprawdzono)>=Date.parse(state.scan.sprawdzono))){
        state.scan=latest;
        state.live=true;
        showOffers();
        showScanner();
      }
    }catch{ /* Zostaje podpisany odczyt z lokalnego pliku. */ }
  }catch{
    $('notice').textContent='Nie udało się odczytać raportu. '+($('panel').hidden?'':'Zostawiam poprzednie wyniki. ')+'Użyj przycisku odświeżania u góry strony.';
  }finally{ $('reload').disabled=false; }
}
$('reload').onclick=refresh;
refresh();
