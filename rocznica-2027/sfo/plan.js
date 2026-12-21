'use strict';
let tripState;
function routeMap(wine,coast,friendLast){
  const north=coast!=='big';
  const stops=wine?'<path class="road" d="M92 88 Q80 56 135 28 L164 43 Q147 77 161 104 Q194 158 137 204"/><circle cx="135" cy="28" r="5"/><text x="146" y="30">Sonoma</text><circle cx="164" cy="43" r="3"/><text x="174" y="48" class="minor">di Rosa</text>':
    '<path class="road" d="M92 88 Q148 76 211 105 T337 99 Q304 143 242 146 T137 204"/><circle cx="337" cy="99" r="5"/><text x="286" y="78">Yosemite</text><text x="251" y="104" class="minor">CA-140</text>';
  return '<svg class="ca-map" viewBox="0 0 382 274" role="img" aria-label="Schemat trasy z San Francisco przez '+(wine?'Sonomę':'Yosemite')+' i Carmel do '+(friendLast?'San Francisco':'Millbrae')+', bez zachowania skali">'+
    '<path fill="#f3efdf" d="M28 0L45 22 40 33 67 61 66 74 90 83 105 53 130 66 119 95 150 130 125 119 104 96 87 90 82 119 88 148 109 173Q160 172 130 202L151 235 194 274H382V0Z"/>'+
    '<g fill="#e1dfc7"><path d="M192 0L315 67 382 162V0Z"/><path d="M167 234L218 260 316 274H198Z"/></g>'+
    '<path fill="none" stroke="#fff" stroke-width="2" d="M95 0L170 84 193 172 280 274 M157 0L213 77 310 117 382 175 M225 0L308 79 370 100"/>'+
    '<g fill="#bdc7a6"><path d="M287 51l14-25 16 25zm42 0 10-18 10 18z"/><path d="M300 54l21-36 23 36z" fill="#9faf91"/></g>'+
    '<g class="points">'+stops+'<path class="coast" d="M137 204 Q153 179 110 174 L85 146 99 118'+(friendLast?' L92 88':'')+'"/>'+
    (north?'<path class="road" d="M137 204L144 185"/>':'<path class="road" d="M137 204 L156 239"/>')+
    '<circle cx="92" cy="88" r="5"/><circle cx="99" cy="118" r="5"/><circle cx="137" cy="204" r="6"/><circle cx="110" cy="174" r="3"/>'+
    '<text x="83" y="65">San Francisco</text><text x="108" y="124">'+(friendLast?'SFO':'Millbrae')+'</text><text x="36" y="176" class="minor">Santa Cruz</text><text x="148" y="209">Carmel</text>'+
    (north?'<text x="153" y="186">'+(coast==='asilomar'?'Asilomar':'Monterey')+'</text>':'<text x="167" y="242">Big Sur</text>')+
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
  const state=tripState={best,choices:{}};
  const linkOut=(name,url)=>link(url,name);
  const date=d=>String(d).padStart(2,'0')+'.11';
  const weekdays=['pt.','sob.','niedz.','pon.','wt.','śr.','czw.'];
  root.innerHTML=`
    <div class="summary">
      <a href="#plan"><small>Trasa samochodem</small><b id="routeKm"></b></a>
      <a href="#noclegi"><small id="stayLabel">8 nocy</small><b id="roomTotal"></b></a>
      <a href="#budzet"><small id="budgetLabel">Razem z lotami</small><b id="totalTop"></b><small id="headroom"></small></a>
      <a href="#ceny"><small>Najlepszy lot za parę</small><b id="bestTop"></b><small id="bestRating"></small></a>
    </div>
    <section id="plan"><div class="trip-heading"><h2>Dzień po dniu</h2><div class="actions"><button id="expand">Rozwiń wszystkie</button><button id="printTrip">Drukuj plan</button></div></div>
    <p class="trip-intro">Godziny lokalne według wariantu SAS z 5.11. Czasy jazdy bez przerw. Potwierdźcie godziny na listopad 2027. <a href="#warianty">Wybierz wariant trasy</a></p><div class="trip-grid"><div id="days"></div>
    <aside class="guide"><div class="mapbox"><div id="scheme"></div>
    <div class="padded" id="warianty"><div class="row"><b>Wariant trasy</b><small>Schemat poglądowy</small></div>
    <fieldset class="triple"><legend>6.11 · San Francisco</legend>
      <label><input type="radio" name="morning" value="pair" checked><span>We dwoje</span></label>
      <label><input type="radio" name="morning" value="meet"><span>Spotkanie</span></label>
      <label><input type="radio" name="morning" value="indoor"><span>Galerie</span></label></fieldset>
    <fieldset><legend>7-9.11 · Dwie noce</legend>
      <label><input type="radio" name="mountain" value="yo" checked><span>Yosemite</span></label>
      <label><input type="radio" name="mountain" value="so"><span>Sonoma</span></label></fieldset>
    <fieldset class="triple"><legend>11.11 · Wycieczka z Carmel</legend>
      <label><input type="radio" name="coast" value="big" checked><span>Big Sur</span></label>
      <label><input type="radio" name="coast" value="asilomar"><span>Asilomar</span></label>
      <label><input type="radio" name="coast" value="aquarium"><span>Akwarium</span></label></fieldset>
    <fieldset><legend>12-13.11 · Ostatnia noc</legend>
      <label><input type="radio" name="last" value="friend" checked><span>Prywatnie</span></label>
      <label><input type="radio" name="last" value="air"><span>Hotel w Millbrae</span></label></fieldset>
    <button id="toVariant" type="button">Pokaż plan na 06.11 ↑</button><p id="lastInfo" aria-live="polite"></p><p id="switchInfo" class="muted"></p><p class="muted">Zmiany planu i kosztów zachowasz do odświeżenia strony. Możesz wydrukować swój wariant.</p>
    </div></div>
    <div class="anniversary"><p class="label">Środa · 10 listopada</p><h3>20. rocznica nad oceanem</h3><p>Point Lobos, degustacja przy Dolores Street i zachód słońca na Carmel Beach. O 18:30 kolacja w Casanovie. Od 11:45 pieszo.</p><button id="goAnniversary">Zobacz dzień rocznicy →</button></div>
    </aside></div></section>
    <section id="noclegi"><h2>Noclegi dla dwojga</h2>
    <p id="stayPlan"></p>
    <div id="stays"></div>
    <p class="muted">Ceny z trivago z 21.12.2026 za cały pobyt dla dwojga. To odczyt historyczny. Brak rezerwacji. W porównywarce ustawcie daty i jeden pokój dla dwóch osób. U wskazanego sprzedawcy potwierdźcie kwotę z podatkami i opłatami, kategorię pokoju oraz termin bezpłatnej anulacji.</p></section>
    <section id="budzet"><h2>Budżet na dwie osoby</h2>
    <div class="trip-grid"><div class="ledger"><div id="ledger"></div></div>
    <aside class="budget-settings">
    <div class="total-box" aria-live="polite"><p class="label">Cały wyjazd · 2 osoby</p><strong id="grand"></strong><p id="perHead"></p><p id="balance"></p><div id="scenarios"></div><p id="comparison"></p></div>
    <div class="box">
    <label for="flightCost">Bilety w obie strony</label><select id="flightCost"></select>
    <div id="customWrap" hidden><label for="customFlight">Własna cena lotów w zł za parę</label><input id="customFlight" type="number" step="0.01" min="0" max="999999" value="${profile.kup}" required></div>
    <label for="extras">Dopłaty poza planem w zł</label><input id="extras" type="number" min="0" max="999999" step="1" value="0" required>
    <label for="usd">Kurs planistyczny USD w zł</label><input id="usd" type="number" step="0.01" min="1" max="10" value="4.20" required>
    <label class="check"><input id="esta" type="checkbox" checked> Dwie nowe autoryzacje ESTA</label>
    <p class="muted">Ceny pokojów zmienisz w sekcji <a href="#noclegi">Noclegi</a>. Symulacja obejmuje dwie osoby. Limit monitoringu lotów pozostaje bez zmian. Ceny z USA i koszt polisy sprawdźcie ponownie przed wyjazdem.</p>
    </div>
    <details class="references"><summary>Źródła i założenia</summary><p>Kurs 4,20 zł to założenie z niewielkim zapasem wobec kursu NBP z 18.12.2026. Lokalnie płacone wydatki przeliczam do pełnych złotych. Loty i hotele podano w PLN.</p>
    <p>Rezerwa obejmuje 10% kosztów poza lotami, m.in. na różnice podatkowe i paliwo. Dopłaty początkowo wynoszą zero. Wpiszcie je w pełnych złotych. Roboczy budżet podróży to ${money(California.budgetTarget)}. Stawki wstępu i formalności mogą się zmienić do listopada 2027.</p>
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
      <article><h3>Przed pierwszą płatnością</h3><p>Potwierdźcie ${linkOut('polisę auta','https://www.insurance.ca.gov/01-consumers/105-type/95-guides/01-auto/auto101.cfm')} dla każdego kierowcy z zagranicznym prawem jazdy, ochronę przy uszkodzeniu auta, udział własny, pomoc drogową i wyposażenie zimowe. Sprawdźcie ${linkOut('dokumenty kierowców','https://www.dmv.ca.gov/portal/file/fast-facts-5-requirements-for-a-california-drivers-license/#page=1')}, paszporty, ${linkOut('ESTA','https://esta.cbp.dhs.gov/')} lub wizy i ochronę medyczną.</p><p>Odbiór auta 7.11 rano w San Francisco, <span id="carReturn"></span> Ustalcie rozliczenie paliwa i opłat drogowych.</p></article>
      <article><h3>Rezerwacje i rocznica</h3><p>Wybierzcie elastyczne taryfy w Carmel i <span id="secondStay"></span>. Zapiszcie daty i godziny anulacji. Uzgodnijcie bagaże 9.11, wczesne śniadanie 10.11 i degustację w Carmel.</p><p>Zapytajcie o ${linkOut('Van Gogh’s Table','https://www.casanovacarmel.com/van-gogh')} na 10.11 o 18:30. Jeśli wymagane minimum przekracza budżet, wybierzcie zwykły stolik.</p></article>
      <article><h3>Przed końcem anulacji</h3><p id="weather"></p><p>Powtórzcie kontrolę 48 godzin przed drogą i rano. Sprawdźcie ${linkOut('Caltrans','https://quickmap.dot.ca.gov/')}. Przy zamknięciu CA-1 sprawdźcie też powrót przez US-101.</p></article>
    </div></section>`;
  const selected=name=>root.querySelector('input[name="'+name+'"]:checked').value;
  const amount=val=>money(Math.round(val*100)/100);
  function numeric(id,fallback){
    const field=byId(id);
    return field.validity.valid?field.valueAsNumber:fallback;
  }
  function simulate(friendLast=selected('last')==='friend'){
    const variant=byId('flightCost').value;
    const flight=variant==='current'&&state.best?state.best.cena:variant==='custom'?numeric('customFlight',profile.kup):variant==='goal'?profile.cel:variant==='buy'?profile.kup:profile.limit;
    return California.calculate({wine:selected('mountain')==='so',morning:selected('morning'),coast:selected('coast'),friendLast,
      rate:numeric('usd',4.2),esta:byId('esta').checked,extras:numeric('extras',0),choices:state.choices,
      flight,rental:profile.transport.wynajemPLN});
  }
  function budget(){
    const select=byId('flightCost'),last=select.value;
    const offers=[['goal','Cel',profile.cel],['buy','Próg zakupu',profile.kup],['limit','Limit',profile.limit]];
    if(state.best)offers.push(['current',state.best.linia||'U linii',state.best.cena]);
    select.innerHTML=offers.map(([key,label,price])=>'<option value="'+key+'">'+escapeText(label)+' · '+money(price)+'</option>').join('')+'<option value="custom">Własna cena</option>';
    select.value=last&&[...select.options].some(o=>o.value===last)?last:'buy';
    byId('customWrap').hidden=select.value!=='custom';
    const friendLast=selected('last')==='friend';
    const {costs,ground,reserve,total}=simulate(friendLast);
    const alternative=simulate(!friendLast);
    const extra=Math.round((friendLast?1:-1)*(alternative.total-total));
    byId('lastInfo').textContent=(friendLast?'Hotel w Millbrae':'Wybrany hotel')+(extra<0?' zmniejsza koszt o ':' zwiększa koszt o ')+money(Math.abs(extra))+' względem noclegu prywatnego. Różnica uwzględnia przejazdy, śniadanie i rezerwę.';
    const flight=amount(total-ground-reserve);
    byId('bestTop').textContent=state.best?money(state.best.cena)+' ↗':'Zobacz loty';
    byId('bestRating').textContent=state.best?Okazje.band(profile,state.best.cena).label:'';
    byId('roomTotal').textContent=money(costs[0].pln);
    byId('budgetLabel').textContent='Razem · loty za '+flight;
    byId('totalTop').textContent=amount(total);
    const gap=Math.round((California.budgetTarget-total)*100)/100;
    byId('headroom').textContent=gap<0?'Ponad budżet o '+amount(-gap):'Zapas '+amount(gap);
    byId('headroom').classList.toggle('over',gap<0);
    byId('balance').textContent=byId('headroom').textContent+' przy budżecie '+money(California.budgetTarget)+'.';
    byId('scenarios').innerHTML=offers.map(([key,label,price])=>'<div class="row '+(key===select.value?'active':'')+'"><span>'+escapeText(label)+' · '+money(price)+'</span><b>'+amount(ground+reserve+price)+'</b></div>').join('');
    const roomForFlights=California.budgetTarget-ground-reserve;
    const available=roomForFlights>0?'Na loty dla pary pozostaje '+money(Math.min(roomForFlights,profile.limit))+' po uwzględnieniu limitu biletów.':'Wydatki na miejscu z rezerwą wyczerpują budżet.';
    byId('comparison').textContent=available+(state.best?'':' Brak świeżej oferty u linii.');
    byId('grand').textContent=amount(total);
    byId('perHead').textContent=amount(total/2)+' na osobę';
    const line=(name,value,note='')=>'<div class="cost"><div><b>'+name+'</b>'+(note?'<small>'+note+'</small>':'')+'</div><strong>'+value+'</strong></div>';
    byId('ledger').innerHTML=line('Loty WAW ⇄ SFO',flight,select.value==='custom'?'Własna wycena za parę':select.value==='limit'?'Limit za parę':select.value==='goal'?'Docelowa cena za parę':select.value==='buy'?'Próg zakupu przy idealnej trasie':'Najlepsza świeża cena u linii')+
      costs.map(c=>line(c.label,money(c.pln),(c.unit==='USD'?c.amount.toLocaleString('pl-PL')+' USD · ':'')+c.desc)).join('')+
      line('Rezerwa 10%',money(reserve),'Od '+money(ground)+' wydatków poza lotami.')+line('Razem',amount(total));
  }
  state.budget=budget;
  function directions(x){
    if(!x.path)return '';
    const first=[x.mapLabel||(x.walk?'Spacer na mapie':'Trasa na mapie'),x.path,x.walk?'walking':'driving'];
    return [first,...(x.legs||[])].map(([label,path,travelmode])=>{
      const params=new URLSearchParams({api:1,origin:path[0],destination:path.at(-1),travelmode});
      if(path.length>2)params.set('waypoints',path.slice(1,-1).join('|'));
      return linkOut(label,'https://www.google.com/maps/dir/?'+params);
    }).join('');
  }
  function updateStays({bases,paidNights,costs}){
    byId('stayPlan').textContent='Bezpłatne noclegi w San Francisco od 5 do 7 listopada'+(selected('last')==='friend'?' i z 12 na 13 listopada.':'. Ostatnia noc w hotelu przy lotnisku.')+' Za '+paidNights+' nocy w hotelach przewidujemy '+money(costs[0].pln)+'.';
    bases.forEach(b=>{
      const card=byId('hotel-'+b.id);
      card.querySelector('.row b').textContent=money(b.price);
      card.querySelector('small').textContent=date(b.start)+' - '+date(b.end)+' · '+(b.nights===1?'1 noc':b.nights+' noce')+' · '+b.seller+(b.meal?' · '+b.meal:'');
      if(b.options)card.querySelector('.ownRate').hidden=typeof b.choice!=='object';
    });
  }
  function ratePicker(b){
    if(!b.options)return '';
    const custom=typeof b.choice==='object';
    return `<div class="rates"><label for="rate-${b.id}">Cena za pobyt</label>
      <select id="rate-${b.id}" data-rate="${b.id}">${b.options.map(([vendor,price],i)=>'<option value="'+i+'" '+(b.choice===i?'selected':'')+'>'+vendor+' · '+money(price)+'</option>').join('')}
      <option value="own" ${custom?'selected':''}>Własna cena</option></select>
      <label class="ownRate">Cały pobyt w zł<input id="own-${b.id}" data-own="${b.id}" type="number" min="1" max="999999" step="1" value="${b.price}" required></label></div>`;
  }
  function draw(){
    const expanded=new Set([...root.querySelectorAll('#days details[open]')].map(x=>x.id));
    if(!byId('day5'))expanded.add('day5');
    const trip=simulate(),{days,bases,nights,paidNights,km}=trip;
    const wine=selected('mountain')==='so',coast=selected('coast');
    const friendLast=selected('last')==='friend';
    byId('stayLabel').textContent=nights+' nocy · '+paidNights+' płatnych';
    byId('weather').innerHTML=wine?'Potwierdźcie dostępność di Rosa i rezerwację w Three Sticks. Sprawdźcie warunki przejazdu do Sonomy.':'Sprawdźcie prognozę, '+linkOut('komunikaty Yosemite','https://www.nps.gov/yose/planyourvisit/conditions.htm')+' i '+linkOut('CA-140','https://roads.dot.ca.gov/?roadnumber=140')+'. Upewnijcie się, że możecie używać odpowiednich łańcuchów. Przy ryzyku utknięcia wybierzcie Sonomę na obie noce.';
    byId('secondStay').textContent=wine?'w Sonomie':'pod Yosemite';
    byId('carReturn').textContent=friendLast?'zwrot 12.11 po południu w mieście do uzgodnienia.':'zwrot 13.11 w Millbrae do uzgodnienia.';
    byId('routeKm').textContent='ok. '+km.toLocaleString('pl-PL')+' km';
    byId('scheme').innerHTML=routeMap(wine,coast,friendLast);
    byId('switchInfo').textContent=(wine?'Sonoma z wizytą w di Rosa. ':'Przy ryzyku śniegu wybierzcie Sonomę. ')+(coast==='aquarium'?'11.11 akwarium zamiast klifów.':coast==='asilomar'?'11.11 spacer w Pacific Grove.':'Przy zamknięciu CA-1 wybierzcie Asilomar.');
    byId('days').innerHTML=days.map(x=>`
      <details class="trip-day ${x.d===10?'special':''}" id="day${x.d}" ${expanded.has('day'+x.d)?'open':''}>
      <summary><span class="date"><b>${date(x.d)}</b>${weekdays[(x.d-5)%7]}</span>
      <span class="day-desc"><strong>${x.title}</strong><small>${x.base?California.hotel[x.base][0]:x.d===13?'Noc w samolocie':'Warszawa'} · ${x.km?'ok. '+x.km+' km · ':''}${x.time}</small></span></summary>
      <div class="agenda">${x.steps.map(([time,desc])=>'<p><b>'+time+'</b><span>'+desc+'</span></p>').join('')}
      <p class="advice">${x.tip}</p>
      ${x.food?'<small class="meal">Posiłki dla dwojga · ok. '+x.food+' USD'+(x.d===10?' poza degustacją i kolacją rocznicową':'')+'</small>':''}
      ${x.base?'<p class="sleep">Nocleg · <a href="#hotel-'+x.base+'">'+California.hotel[x.base][1]+'</a></p>':''}
      <div class="source-links">${directions(x)}${(x.refs||[]).map(a=>linkOut(...a)).join('')}</div></div></details>`).join('');
    byId('stays').innerHTML=bases.map(b=>`<article id="hotel-${b.id}"><div class="row"><span class="label">${b.city}</span><b></b></div>
      <h3>${b.name}</h3><small></small>${ratePicker(b)}
      <p>${b.food}</p><div class="source-links">${b.url?linkOut('Informacje hotelu',b.url):''}${b.comparison?linkOut('Porównaj na trivago',b.comparison):''}</div></article>`).join('');
    updateStays(trip);
    budget();
  }
  const allDays=()=>[...root.querySelectorAll('.trip-day')];
  const isExpanded=()=>allDays().every(x=>x.open);
  byId('days').addEventListener('toggle',()=>{byId('expand').textContent=isExpanded()?'Zwiń wszystkie':'Rozwiń wszystkie';},true);
  byId('expand').onclick=()=>{const open=!isExpanded();allDays().forEach(x=>x.open=open);};
  function revealDay(n){
    const target=byId('day'+n);
    target.open=true;
    target.querySelector('summary').focus({preventScroll:true});
    target.scrollIntoView();
  }
  let chosenDay=6;
  byId('toVariant').onclick=()=>revealDay(chosenDay);
  byId('goAnniversary').onclick=()=>revealDay(10);
  function refresh(field){
    if(field.dataset.rate){
      const id=field.dataset.rate;
      state.choices[id]=field.value==='own'?{price:byId('own-'+id).valueAsNumber}:Number(field.value);
    }
    if(field.dataset.own)state.choices[field.dataset.own]={price:field.valueAsNumber};
    if(field.dataset.rate||field.dataset.own)updateStays(simulate());
    budget();
  }
  root.addEventListener('change',e=>{
    const field=e.target;
    if(field.type==='radio'){
      chosenDay={morning:6,mountain:7,coast:11,last:12}[field.name];
      byId('toVariant').textContent='Pokaż plan na '+date(chosenDay)+' ↑';
      draw();
    }else if(field.type==='number'&&!field.validity.valid){
      field.value=field.defaultValue;
      refresh(field);
    }else if(field.type!=='number')refresh(field);
  });
  root.addEventListener('input',e=>{
    if(e.target.type==='number'&&e.target.validity.valid)refresh(e.target);
  });
  byId('printTrip').onclick=()=>window.print();
  let restore=[];
  window.addEventListener('beforeprint',()=>{restore=allDays().filter(x=>!x.open);restore.forEach(x=>x.open=true);});
  window.addEventListener('afterprint',()=>restore.forEach(x=>x.open=false));
  draw();
  const dayTarget=document.getElementById(location.hash.slice(1));
  if(dayTarget?.classList.contains('trip-day'))dayTarget.open=true;
}
