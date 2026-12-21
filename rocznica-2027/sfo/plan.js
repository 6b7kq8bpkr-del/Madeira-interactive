'use strict';
let tripState;
function routeMap(wine,rain,friendLast){
  const stops=wine?'<path class="road" d="M92 88 Q80 56 135 28 Q147 77 161 104 Q194 158 137 204"/><circle cx="135" cy="28" r="5"/><text x="146" y="30">Sonoma</text>':
    '<path class="road" d="M92 88 Q148 76 211 105 T337 99 Q304 143 242 146 T137 204"/><circle cx="337" cy="99" r="5"/><text x="286" y="78">Yosemite</text><text x="251" y="104" class="minor">CA-140</text>';
  return '<svg class="ca-map" viewBox="0 0 382 274" role="img" aria-label="Schemat trasy z San Francisco przez '+(wine?'Sonomę':'Yosemite')+' i Carmel do '+(friendLast?'San Francisco':'Millbrae')+', bez zachowania skali">'+
    '<path fill="#f3efdf" d="M28 0L45 22 40 33 67 61 66 74 90 83 105 53 130 66 119 95 150 130 125 119 104 96 87 90 82 119 88 148 109 173Q160 172 130 202L151 235 194 274H382V0Z"/>'+
    '<g fill="#e1dfc7"><path d="M192 0L315 67 382 162V0Z"/><path d="M167 234L218 260 316 274H198Z"/></g>'+
    '<path fill="none" stroke="#fff" stroke-width="2" d="M95 0L170 84 193 172 280 274 M157 0L213 77 310 117 382 175 M225 0L308 79 370 100"/>'+
    '<g fill="#bdc7a6"><path d="M287 51l14-25 16 25zm42 0 10-18 10 18z"/><path d="M300 54l21-36 23 36z" fill="#9faf91"/></g>'+
    '<g class="points">'+stops+'<path class="coast" d="M137 204 Q153 179 110 174 L85 146 99 118'+(friendLast?' L92 88':'')+'"/>'+
    (rain?'<path class="road" d="M137 204L144 185"/>':'<path class="road" d="M137 204 L156 239"/>')+
    '<circle cx="92" cy="88" r="5"/><circle cx="99" cy="118" r="5"/><circle cx="137" cy="204" r="6"/><circle cx="110" cy="174" r="3"/>'+
    '<text x="83" y="65">San Francisco</text><text x="108" y="124">'+(friendLast?'SFO':'Millbrae')+'</text><text x="36" y="176" class="minor">Santa Cruz</text><text x="148" y="209">Carmel</text>'+
    (rain?'<text x="153" y="186">Monterey</text>':'<text x="167" y="242">Big Sur</text>')+
    '<text class="sea" x="22" y="228">Pacyfik</text></g></svg>';
}
function showTrip(profile,best){
  const root=byId('podroz');
  if(tripState){
    if(tripState.best?.cena!==best?.cena){
      tripState.best=best;
      tripState.budget();
    }
    return;
  }
  const state=tripState={best};
  const linkOut=(name,url)=>link(url,name);
  const date=d=>String(d).padStart(2,'0')+'.11';
  const weekdays=['pt.','sob.','niedz.','pon.','wt.','śr.','czw.'];
  root.innerHTML=`
    <div class="summary">
      <a href="#plan"><small>Trasa samochodem</small><b id="routeKm"></b></a>
      <a href="#noclegi"><small id="stayLabel">8 nocy</small><b id="roomTotal"></b></a>
      <a href="#budzet"><small id="budgetLabel">Razem z lotami</small><b id="totalTop"></b></a>
      <a href="#ceny"><small>Najlepszy lot za parę</small><b id="bestTop"></b><small id="bestRating"></small></a>
    </div>
    <section id="plan"><div class="trip-heading"><h2>Dzień po dniu</h2><div class="actions"><button id="expand">Rozwiń wszystkie</button><button id="printTrip">Drukuj plan</button></div></div>
    <p class="trip-intro">Godziny lokalne według wariantu SAS z 5.11. Czasy jazdy są orientacyjne i nie obejmują przerw.</p><div class="trip-grid"><div id="days"></div>
    <aside class="guide"><div class="mapbox"><div id="scheme"></div>
    <div class="padded"><div class="row"><b>Wariant trasy</b><small>Schemat poglądowy</small></div>
    <fieldset><legend>7-9.11 · Dwie noce</legend>
      <label><input type="radio" name="mountain" value="yo" checked><span>Yosemite</span></label>
      <label><input type="radio" name="mountain" value="so"><span>Sonoma</span></label></fieldset>
    <fieldset><legend>11.11 · Wycieczka z Carmel</legend>
      <label><input type="radio" name="coast" value="big" checked><span>Big Sur</span></label>
      <label><input type="radio" name="coast" value="aquarium"><span>Monterey</span></label></fieldset>
    <fieldset><legend>12-13.11 · Ostatnia noc</legend>
      <label><input type="radio" name="last" value="friend" checked><span>U koleżanki</span></label>
      <label><input type="radio" name="last" value="air"><span>Hotel w Millbrae</span></label></fieldset>
    <p id="lastInfo" aria-live="polite"></p><p id="switchInfo" class="muted"></p><p class="muted">Wybór zmienia trasę, noclegi i budżet do odświeżenia strony.</p>
    </div></div>
    <div class="anniversary"><p class="label">Środa · 10 listopada</p><h3>20. rocznica nad oceanem</h3><p>Cyprysy w Point Lobos, wino w Carmel i kolacja w Casanovie. Po lunchu już bez samochodu.</p><button id="goAnniversary">Zobacz dzień rocznicy →</button></div>
    </aside></div></section>
    <section id="noclegi"><h2>Noclegi dla dwojga</h2>
    <p id="stayPlan"></p>
    <div id="stays"></div>
    <p class="muted">Ceny z trivago z 21.12.2026 za cały pobyt dla dwojga. Hotele nie są zarezerwowane. Linki prowadzą do stron hoteli. U wskazanego sprzedawcy potwierdźcie kwotę z podatkami i opłatami, kategorię pokoju oraz termin bezpłatnej anulacji.</p></section>
    <section id="budzet"><h2>Budżet na dwie osoby</h2>
    <div class="trip-grid"><div class="ledger"><div id="ledger"></div></div>
    <aside class="budget-settings">
    <div class="total-box" aria-live="polite"><p class="label">Cały wyjazd · 2 osoby</p><strong id="grand"></strong><p id="perHead"></p><p id="comparison"></p></div>
    <div class="box">
    <label for="flightCost">Bilety w obie strony</label><select id="flightCost"></select>
    <label for="usd">Kurs planistyczny USD w zł</label><input id="usd" type="number" step="0.01" min="1" max="10" value="4.20">
    <label class="check"><input id="esta" type="checkbox" checked> Dwie nowe autoryzacje ESTA</label>
    <p class="muted">Zmieniasz tylko symulację. Limit monitoringu lotów pozostaje bez zmian. Ceny z USA i koszt polisy sprawdźcie ponownie przed wyjazdem.</p>
    </div>
    <details class="references"><summary>Źródła i założenia</summary><p>Kurs 4,20 zł to założenie z niewielkim zapasem wobec kursu NBP z 18.12.2026. Lokalnie płacone wydatki przeliczam do pełnych złotych. Loty i hotele podano w PLN.</p>
    <p>Rezerwa obejmuje 10% kosztów poza lotami, m.in. na różnice podatkowe i paliwo. Brak wyceny ewentualnego rozszerzenia polisy auta, zakupu łańcuchów i wydatków osobistych. Stawki wstępu i formalności mogą się zmienić do listopada 2027.</p>
    <div class="source-links">${[
      ['NBP','https://rss.nbp.pl/kursy/TabRss.aspx?n=2026%2Fa%2F26a246'],
      ['Opłaty ESTA','https://www.help.cbp.gov/s/all-alerts-and-announcements?language=en_US'],
      ['Yosemite','https://www.nps.gov/yose/planyourvisit/fees.htm'],
      ['Pfeiffer Big Sur','https://parks.ca.gov/?page_id=29838'],
      ['Point Lobos','https://parks.ca.gov/?page_id=571'],
      ['Natural Bridges','https://parks.ca.gov/541'],
      ['Akwarium','https://www.montereybayaquarium.org/visit/admission-tickets/']
    ].map(a=>linkOut(...a)).join('')}</div></details>
    </aside></div></section>
    <section id="przed"><h2>Co ustalić przed wyjazdem</h2><div class="prep">
      <article><h3>Samochód od znajomej</h3><p>Odbiór 7.11 rano w San Francisco, <span id="carReturn"></span> Sprawdźcie, czy polisa obejmuje oboje kierowców, szkody i pomoc drogową. Ustalcie rozliczenie paliwa oraz opłat z tablic rejestracyjnych.</p></article>
      <article><h3>Rezerwacje</h3><p>Najpierw noclegi z możliwością bezpłatnego odwołania w Carmel i <span id="secondStay"></span>. Zapiszcie daty bezkosztowej anulacji. Kiedy ruszą rezerwacje na 10.11, poproście o stolik w Casanovie. Przed wylotem sprawdźcie paszporty i ${linkOut('ESTA','https://esta.cbp.dhs.gov/')} lub wizy.</p></article>
      <article><h3>Pogoda i drogi</h3><p>Przed terminem anulowania noclegów, dwa dni przed wyjazdem i rano sprawdźcie ${linkOut('Yosemite','https://www.nps.gov/yose/planyourvisit/conditions.htm')} i ${linkOut('Caltrans','https://quickmap.dot.ca.gov/')}. Bez odpowiednich łańcuchów przy ryzyku śniegu wybierzcie Sonomę. Przy zamknięciu CA-1 sprawdźcie też dojazd w okolice SFO.</p></article>
    </div></section>`;
  const selected=name=>root.querySelector('input[name="'+name+'"]:checked').value;
  const amount=val=>money(Math.round(val*100)/100);
  function simulate(friendLast=selected('last')==='friend'){
    const variant=byId('flightCost').value;
    const flight=variant==='current'&&state.best?state.best.cena:variant==='goal'?profile.cel:variant==='buy'?profile.kup:profile.limit;
    const input=byId('usd');
    return California.calculate({wine:selected('mountain')==='so',rain:selected('coast')==='aquarium',friendLast,
      rate:input.validity.valid&&input.valueAsNumber?input.valueAsNumber:4.2,esta:byId('esta').checked,
      flight,rental:profile.transport.wynajemPLN});
  }
  function budget(){
    const select=byId('flightCost'),last=select.value;
    select.innerHTML='<option value="limit">Limit · '+money(profile.limit)+'</option><option value="goal">Cel · '+money(profile.cel)+'</option>'+
      '<option value="buy">Próg zakupu · '+money(profile.kup)+'</option>'+
      (state.best?'<option value="current">U linii · '+money(state.best.cena)+'</option>':'');
    if([...select.options].some(o=>o.value===last)) select.value=last;
    const friendLast=selected('last')==='friend';
    const {costs,ground,reserve,total}=simulate(friendLast);
    const alternative=simulate(!friendLast);
    const extra=Math.round((friendLast?1:-1)*(alternative.total-total));
    byId('lastInfo').textContent=(friendLast?'Hotel w Millbrae':'Wybrany hotel')+' zwiększa budżet o '+money(extra)+' względem noclegu u koleżanki. Różnica uwzględnia przejazdy, śniadanie i rezerwę.';
    const flight=amount(total-ground-reserve);
    byId('bestTop').textContent=state.best?money(state.best.cena)+' ↗':'Zobacz loty';
    byId('bestRating').textContent=state.best?Okazje.band(profile,state.best.cena).label:'';
    byId('roomTotal').textContent=money(costs[0].pln);
    byId('budgetLabel').textContent='Razem · loty za '+flight;
    byId('totalTop').textContent=amount(total);
    byId('comparison').textContent=state.best?'Z lotami '+state.best.linia+' za '+money(state.best.cena)+' cała podróż kosztowałaby '+amount(ground+reserve+state.best.cena)+'.':'Brak świeżej oferty u linii. Dostępne są symulacje dla celu i limitu.';
    byId('grand').textContent=amount(total);
    byId('perHead').textContent=amount(total/2)+' na osobę';
    const line=(name,value,note='')=>'<div class="cost"><div><b>'+name+'</b>'+(note?'<small>'+note+'</small>':'')+'</div><strong>'+value+'</strong></div>';
    byId('ledger').innerHTML=line('Loty WAW ⇄ SFO',flight,select.value==='limit'?'Limit za parę':select.value==='goal'?'Docelowa cena za parę':select.value==='buy'?'Próg zakupu przy idealnej trasie':'Najlepsza świeża cena u linii')+
      costs.map(c=>line(c.label,money(c.pln),(c.unit==='USD'?c.amount.toLocaleString('pl-PL')+' USD · ':'')+c.desc)).join('')+
      line('Rezerwa 10%',money(reserve),'Od '+money(ground)+' wydatków poza lotami.')+line('Razem',amount(total));
  }
  state.budget=budget;
  function directions(x){
    if(!x.path)return '';
    const params=new URLSearchParams({api:1,origin:x.path[0],destination:x.path.at(-1),travelmode:x.walk?'walking':'driving'});
    if(x.path.length>2)params.set('waypoints',x.path.slice(1,-1).join('|'));
    return linkOut(x.walk?'Spacer na mapie':'Trasa na mapie','https://www.google.com/maps/dir/?'+params);
  }
  function draw(){
    const expanded=new Set([...root.querySelectorAll('#days details[open]')].map(x=>x.id));
    if(!byId('day5'))expanded.add('day5');
    const {days,bases,nights,paidNights,km,costs}=simulate();
    const wine=selected('mountain')==='so',rain=selected('coast')==='aquarium';
    const friendLast=selected('last')==='friend';
    byId('stayLabel').textContent=nights+' nocy · '+paidNights+' płatnych';
    byId('stayPlan').textContent='U koleżanki w San Francisco bez opłat od 5 do 7 listopada'+(friendLast?' i z 12 na 13 listopada.':'. Ostatnią noc spędzacie w hotelu przy lotnisku.')+' Za '+paidNights+' nocy w hotelach zapłacicie łącznie ok. '+money(costs[0].pln)+'.';
    byId('secondStay').textContent=wine?'w Sonomie':'pod Yosemite';
    byId('carReturn').textContent=friendLast?'zwrot 12.11 po południu w mieście do uzgodnienia.':'zwrot 13.11 w Millbrae do uzgodnienia.';
    byId('routeKm').textContent='ok. '+km.toLocaleString('pl-PL')+' km';
    byId('scheme').innerHTML=routeMap(wine,rain,friendLast);
    byId('switchInfo').textContent=(wine?'Sonoma zamiast gór. ':'Przy ryzyku śniegu zamiast gór wybierzcie Sonomę. ')+(rain?'11.11 akwarium zamiast klifów.':'Przy zamknięciu CA-1 wybierzcie Monterey.');
    byId('days').innerHTML=days.map(x=>`
      <details class="trip-day ${x.d===10?'special':''}" id="day${x.d}" ${expanded.has('day'+x.d)?'open':''}>
      <summary><span class="date"><b>${date(x.d)}</b>${weekdays[(x.d-5)%7]}</span>
      <span class="day-desc"><strong>${x.title}</strong><small>${x.base?California.hotel[x.base][0]:x.d===13?'Noc w samolocie':'Warszawa'} · ${x.km?'ok. '+x.km+' km · ':''}${x.time}</small></span></summary>
      <div class="agenda">${x.steps.map(([time,desc])=>'<p><b>'+time+'</b><span>'+desc+'</span></p>').join('')}
      <p class="advice">${x.tip}</p>
      ${x.food?'<small class="meal">Posiłki dla dwojga · ok. '+x.food+' USD'+(x.d===10?' poza degustacją i kolacją rocznicową':'')+'</small>':''}
      ${x.base?'<p class="sleep">Nocleg · <a href="#hotel-'+x.base+'">'+California.hotel[x.base][1]+'</a></p>':''}
      <div class="source-links">${directions(x)}${(x.refs||[]).map(a=>linkOut(...a)).join('')}</div></div></details>`).join('');
    byId('stays').innerHTML=bases.map(b=>`<article id="hotel-${b.id}"><div class="row"><span class="label">${b.city}</span><b>${money(b.price)}</b></div>
      <h3>${b.name}</h3><small>${date(b.start)} - ${date(b.end)} · ${b.nights===1?'1 noc':b.nights+' noce'} · ${b.seller}</small>
      <p>${b.food}</p>${b.url?linkOut('Informacje hotelu',b.url):''}</article>`).join('');
    budget();
  }
  const allDays=()=>[...root.querySelectorAll('.trip-day')];
  const isExpanded=()=>allDays().every(x=>x.open);
  byId('days').addEventListener('toggle',()=>{byId('expand').textContent=isExpanded()?'Zwiń wszystkie':'Rozwiń wszystkie';},true);
  byId('expand').onclick=()=>{const open=!isExpanded();allDays().forEach(x=>x.open=open);};
  byId('goAnniversary').onclick=()=>{byId('day10').open=true;byId('day10').scrollIntoView();};
  root.addEventListener('change',e=>{
    if(e.target.type==='radio')draw();
    else {
      if(e.target.id==='usd'&&(!e.target.validity.valid||!e.target.valueAsNumber))e.target.value='4.20';
      budget();
    }
  });
  byId('usd').oninput=e=>{if(e.target.validity.valid&&e.target.valueAsNumber)budget();};
  byId('printTrip').onclick=()=>window.print();
  let restore=[];
  window.addEventListener('beforeprint',()=>{restore=allDays().filter(x=>!x.open);restore.forEach(x=>x.open=true);});
  window.addEventListener('afterprint',()=>restore.forEach(x=>x.open=false));
  draw();
  const dayTarget=document.getElementById(location.hash.slice(1));
  if(dayTarget?.classList.contains('trip-day'))dayTarget.open=true;
}
