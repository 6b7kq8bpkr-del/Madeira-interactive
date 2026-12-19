// Desktop uses the same trip, saved choices and validated price ledger as the detailed plan.
window.UcoDesktop = { mount(options) {
  'use strict';
  const {app, data:D, escape:esc, image, done, calc, budget, setPairs, setHotel}=options;
  if (!window.UcoFlights || !CSS.supports('selector(&)')) return;
  const wide = matchMedia('(min-width:1000px)');
  const P = D.prog, cfg = P.budzet, rules = P.loty.monitoring;
  const byId = id => document.getElementById(id);
  const names = ['Witaj, Mendoza','Pod Aconcaguą','Winnica Lagarde','Droga do Uco','20. rocznica','Manzano Histórico','Buenos Aires','Powrót do domu'];
  const hotels = ['Lares + Laguna Suite','Finca Adalgisa + Laguna Suite','Chozos + Laguna Suite','Lares + Cordón del Plata'];
  const money = n => n.toLocaleString('pl-PL',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2})
    .replace(/^(\d)(\d{3})(?=,|$)/,'$1 $2')+' zł';
  const format = (v, options) => Number.isFinite(Date.parse(v)) ?
    new Date(v).toLocaleString('pl-PL',{timeZone:'Europe/Warsaw',...options}) : 'brak daty';
  const stamp = v => format(v,{day:'numeric', month:'2-digit', year:'numeric',hour:'2-digit',minute:'2-digit'});
  const date = v => format(v,{day:'numeric',month:'long',year:'numeric'});
  const dayKey = d => 'dzien-'+d.date.split('.')[0];
  const fullDay = d => 'd'+d.date.replace('.','-');
  const menu = {start:'Przegląd',przeloty:'Loty',podroz:'Plan podróży',koszty:'Budżet',grupa:'Ustalenia'};
  const paths={start:'M3 10 12 3l9 7v11h-6v-7H9v7H3z',przeloty:'M2 14l8-5V4a2 2 0 1 1 4 0v5l8 5v3l-8-3v5l2 2v1l-4-1-4 1v-1l2-2v-5l-8 3z',podroz:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6 2V5',koszty:'M20 9V6H4a2 2 0 0 1 0-4h13v4M2 4v15q0 2 2 2h16v-6m1-5h-6a3 3 0 0 0 0 6h6z',grupa:'M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 21v-2a6 5 0 0 1 6-5h3a6 5 0 0 1 6 5v2m0-16a4 4 0 0 1 0 7m2 3q3 1 3 6',find:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 6 6',arrow:'M3 12h17m-6-6 6 6-6 6',ext:'M5 19 19 5M6 5h13v13'};
  const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[key]}"/></svg>`;
  const link = (id,text,cls='link') => `<a class="${cls}" href="#${id}">${text}${icon('arrow')}</a>`;
  const row = (id,text,description='') => link(id,`<span>${text}${description?`<small>${description}</small>`:''}</span>`,'navitem');
  const label = (text,key) => `<div class="label">${key?icon(key):''}${text}</div>`;
  const note = t => `<p class="sub">${t}</p>`;
  const box = (html,cls='') => `<section class="box ${cls}">${html}</section>`;
  const two = (a,b) => `<div class="split">${a}${b}</div>`;
  const actions = (...a) => `<div class="actions">${a.join('')}</div>`;
  const table = rows => `<table>${rows.map(([t,v])=>`<tr><td>${t}</td><td>${v}</td></tr>`).join('')}</table>`;
  const title = s => `<h2 class="heading" role="heading" aria-level="1">${s}</h2>`;
  const credit = p => `<a href="${esc(p.page)}" target="_blank" rel="noopener">${esc(p.cap)} · ${esc(p.au)} · ${esc(p.lic)}</a>`;
  const heading = document.createElement('header');
  heading.className='trip-ui trip-head';
  // One navigation for the daily overview and all the detailed tools.
  const extras={
    trasa:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6 2V5',
    hotele:'M3 19V5m18 14v-7a2 2 0 0 0-2-2H9v6M3 16h18M3 10h3a2 2 0 0 1 2 2v4',
    buenos:'M4 21h16M6 20V9h5v11m0-14h7v14M14 6V3m0 7h1m-1 4h1',
    przygotowania:'M9 5H5v16h14V5h-4M9 3h6v4H9zM8 13l3 3 5-6',
    galeria:'M3 4h18v16H3zM4 18l6-7 4 4 3-3 4 4M16 8h.1',
    calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16',
    settings:'M3 7h9m4 0h5M3 17h3m4 0h11M12 5h4v4h-4zM6 15h4v4H6z',
    timer:'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9M12 7v5l3 2',
    reload:'M20 5v6h-6m6 0a8 8 0 1 0-1 6',
    small:'M9 6l6 6-6 6',
    full:'M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14',
    podroz:'M5 5h12a3.5 3.5 0 0 1 0 7H7a3.5 3.5 0 0 0 0 7h11M3 5a2 2 0 1 1 4 0 2 2 0 1 1-4 0m14 14a2 2 0 1 1 4 0 2 2 0 1 1-4 0',
    close:'M6 6l12 12M6 18 18 6',
    start:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
  };
  Object.assign(paths,extras);
  const localMenu={trasa:'Mapa trasy',hotele:'Hotele',buenos:'Buenos Aires',przygotowania:'Przygotowania',galeria:'Galeria'};
  const navLinks=items=>Object.entries(items).map(([k,t])=>`<a href="#${k}">${icon(k)}${t}</a>`).join('');
  heading.innerHTML=`
    <a href="#start" class="brand">
      <svg viewBox="0 0 48 36" aria-hidden="true"><circle cx="31" cy="10" r="8" fill="#ffb965" stroke="none"/><path d="M2 29 16 7l13 22m-9 0 11-16 14 16M3 34h42M10 16l5 2 4-5m10 3 4 3 3-1" stroke-width="2.4"/></svg>
      <span>Argentyna<small>Listopad 2027</small></span>
    </a>
    <button id="trip-find">${icon('find')} Szukaj <kbd>/</kbd></button>
    <nav aria-label="Podróż"><p>Organizacja</p>${navLinks(menu)}<p>Na miejscu</p>${navLinks(localMenu)}</nav>
    <div class="rail-foot">
      <svg class="ridges" viewBox="0 0 220 70" aria-hidden="true"><circle cx="149" cy="30" r="18" stroke="#f8c58a"/>
        <path d="M0 49 16 45 38 29 58 45 101 10 132 36 145 33 155 43 179 22 201 38 220 30M19 54 38 39 52 49M71 45 99 23 98 37 108 31 136 51M123 54 145 43 151 47 178 31 186 41 194 40 220 54M0 62q49-20 110-5t110-4M0 69q68-21 124-3t96-4" /></svg>
      <a href="#pelny-plan">${icon('full')}Pełny plan</a>
      <button id="trip-theme">${byId('theme').innerHTML}Zmień motyw</button>
    </div>`;
  const panel = document.createElement('main');
  panel.className='trip-ui frame';
  panel.id='trip-home';
  panel.tabIndex=-1;
  const search = document.createElement('dialog');
  search.className='trip-ui';
  search.setAttribute('aria-label','Szukaj w podróży');
  search.innerHTML=`<div class="between"><input type="search" aria-label="Szukaj miejsca, dnia lub narzędzia" placeholder="Szukaj, np. Don Julio, bagaż, 10.11"><button aria-label="Zamknij">×</button></div><div id="trip-results"></div>`;
  app.before(heading,panel,search);
  // Preserve all old fragment identifiers. Give each new link a real, stable target too.
  app.insertAdjacentHTML('afterbegin','<div id="pelny-plan"></div>');
  const aliases = {przeloty:'loty',koszty:'budzet',grupa:'decyzje',podroz:'plan'};
  for (const d of D.days) aliases[dayKey(d)]=fullDay(d);
  const anchors = Object.keys(aliases).map(k=>`<span id="${k}"></span>`).join('');
  panel.innerHTML=anchors+'<div id="trip-body"></div>';
  const content=byId('trip-body');
  const directory=[
    ['przeloty','Loty i historia cen','Buenos Aires, Mendoza, bilety i limity'],
    ['finder-buenos','Monitoring lotów','Połączenia, bagaż, odczyty cen i warunki'],
    ['finder-promos','Promocje i fora','Kody, portale i zapisane tropy'],
    ['finder-plan','Formularze linii','Wyszukiwanie i trasy'],
    ['kalk','Kalkulator oferty','Dopłaty, waluty i porównanie biletów'],
    ['radar','Radar cen i źródła','Sygnały z rynku'],
    ['kalendarz','Kalendarz lotów','Fazy zakupu i terminy'],
    ['zadania','Zadania i alerty','Usługi i newslettery'],
    ['podroz','Plan podróży','Wszystkie dni'],
    ['trasa','Mapa i dojazdy','Bazy, trasy i przejazdy'],
    ['hotele','Hotele','Noclegi, pokoje i ceny'],
    ['buenos','Buenos Aires','Stopover, Palermo i tango'],
    ['galeria','Galeria','Zdjęcia z trasy'],
    ['przygotowania','Przygotowania','Bagaż, formalności i notatki'],
    ['koszty','Koszty i porównanie hoteli','Budżet za parę'],
    ['budzet','Pełny budżet','Wyceny, kursy, warianty i dodatki'],
    ['upgrade','Dodatki','Opcje wyjazdu i ich koszt'],
    ['grupa','Grupa i ankieta','Odpowiedzi par i ustalenia'],
    ['decyzje','Decyzje i oś czasu','Terminy, płatności i podsumowanie'],
    ['rezerwacje','Rezerwacje','Terminy hoteli, kolacji i atrakcji'],
    ...D.days.map((d,i)=>[dayKey(d),d.date+' · '+names[i],d.noc,d.title,d.krotko]),
    ['pelny-plan','Pełny plan','Wszystkie sekcje, druk i pobranie kalendarza']
  ];
  const pending = () => P.decyzje.filter(x=>x.stan!=='zamknieta' && !done(x.id)).sort((a,b)=>a.do.localeCompare(b.do));
  const balance = (n,limit) => n>limit ? money(n-limit)+' ponad budżet' : money(limit-n)+' zapasu';
  const amount = (offer,value=offer.price) => (offer.minimum?'od ':'')+money(value);
  function tiles(){
    return '<div class="tiles">'+D.days.map((d,i)=>`<a class="tile ${d.anniv?'ann':''}" href="#${dayKey(d)}">
      ${image(heroPhotos[i],'',false,'22vw')}<small>${esc(d.date)} · ${esc(d.dow)}</small><b>${names[i]}</b></a>`).join('')+'</div>';
  }
  const cover=D.gallery.find(p=>p.cap==='Vista Flores, dolina Uco')||D.hero;
  const heroPhotos=[49,28,25,18,30,7,52,59].map((n,i)=>D.gallery[n]||D.days[i].img);
  const labels={pary:'Liczba par',hotele:'Wybór hoteli',wylot:'Data wylotu',kasa:'Podział płatności',planb:'Plan awaryjny',loty:'Zakup biletów',upgrade:'Dodatki',kolacja:'Kolacja w Buenos'};
  const activity=[
    'Transfer z lotniska i odpoczynek w Chacras de Coria.',
    'Droga RN7, Puente del Inca i spacer nad laguną Horcones.',
    'Lunch w Fogón i popołudniowa degustacja w Lagarde.',
    'Galeria Killka, wizyta w Salentein i przejazd do Casa de Uco.',
    'Wizyta w Zuccardi, piknik nad laguną i toast o zachodzie słońca.',
    'Spacer w Manzano Histórico i asado w hotelu.',
    'Przelot do Buenos, Palermo i kolacja w Don Julio.',
    'Recoleta, księgarnia El Ateneo i wieczorny wylot do Europy.'
  ];
  const stay=(i,B)=>i===7?'Noc w samolocie':B.o.hotele[i<3?0:i<6?1:2];
  const shortDate=d=>format(d,{day:'numeric',month:'short'});
  // The trip and flight caps are independent. Changing a hotel never raises the flight cap.
  function limits(b,flightLimit){
    const fixed=Math.round((b.razem-b.loty)*100)/100;
    const available=Math.floor((cfg.sufit-fixed)*100+1e-6)/100;
    return {fixed,room:Math.max(0,Math.min(flightLimit,available)),available};
  }
  function decisionRows(list){
    return list.map(x=>`<button class="decision ${done(x.id)?'settled':''}" id="pick-${x.id}" data-pick="${x.id}">
      ${icon(done(x.id)?'przygotowania':'small')}<span>${esc(labels[x.id]||x.t)}</span><time>${shortDate(x.do)}</time>${icon('small')}</button>`).join('');
  }
  function home(view,B){
    const {current:c,limit,split:s}=view;
    const {room,available}=limits(B.b,limit);
    const cost=c?calc(B.o,B.np,c.price).razem:B.b.razem;
    const over=c && c.price>room;
    const status=c?(over?'Czekamy na tańsze loty':c.verified?'Sprawdź dostępność':'Sprawdź dopłaty i warunki'):
      s.signal?'Sprawdź loty do Mendozy':'Czekamy na pełną wycenę';
    const decisions=pending();
    const target=room<limit?'Przy tym budżecie':'Limit za parę';
    const fareLabel=c?.name==='Buenos + krajowe'?'Dwa bilety · Buenos Aires i Mendoza':c?.name;
    const foot=c?(c.minimum?'Przed dopłatami, bez wspólnej ochrony.':c.verified?'Potwierdź dostępność przed zakupem.':'Warunki wymagają sprawdzenia.'):
      s.best?'Tylko Buenos Aires za '+money(s.best.cenaPara)+'.':'Brak świeżej ceny dla wybranych dat.';
    const budgetHint=available<0?'Sam pobyt przekracza budżet.':room<limit?'Na loty pozostaje '+money(room)+'.':'Z lotami za '+money(limit)+' wyjazd kosztuje '+money(calc(B.o,B.np,limit).razem)+'.';
    const anniversary=Math.ceil((Date.parse('2027-11-10')-Date.parse(new Date().toLocaleDateString('en-CA',{timeZone:'Europe/Warsaw'})))/86400000);
    return `<section class="panorama">${image(cover,'',true,'90vw')}
        <div>${label('20. rocznica ślubu')}${title('Mendoza i Buenos Aires')}
        <p>${icon('calendar')}Wylot 4 lub 5.11 · powrót 14.11.2027 <i></i>${icon('grupa')}${B.np} pary <i></i>7 nocy</p></div>
        <a class="annlink" href="#dzien-10"><span>${anniversary>0?'Do rocznicy':'Rocznica ślubu'}</span><b>${anniversary>0?anniversary+(anniversary===1?' dzień':' dni'):'10.11.2027'}</b>${icon('arrow')}</a>
      </section>
      <div class="board">
        ${box(`<div class="block-title">${label('Loty dla dwóch osób','przeloty')}${link('przeloty','Porównaj loty','primary')}</div>
          <h2>${status}</h2>
          <div class="compare">
            <div><small>${c?'Wycena całej trasy':'Wycena'}</small><strong>${c?amount(c):'Brak sumy'}</strong></div>
            <div><small>${target}</small><b>${money(room)}</b></div>
            <div><small>${over?'Ponad limit':'Zapas'}</small><b class="${over?'warn':''}">${c?money(Math.abs(c.price-room)):'-'}</b></div>
          </div>
          ${note((c?esc(fareLabel)+'. ':'')+foot)}
          <div class="watch">${icon('timer')}<span>${s.best?'Samo Buenos':'Główny bilet'} ${s.best?'<b>'+money(s.best.cenaPara)+'</b>':'bez wyceny'} · cel ${money(rules.buenos.sygnalPara)}</span>
          ${link('finder-buenos','Monitor')}</div>`,'fares')}
        ${box(`<div class="block-title">${label('Budżet pary','koszty')}<button id="simulate">${icon('settings')}Symuluj</button></div>
          <div class="trip-sum">${c?amount(c,cost):money(cost)}</div>
          <div class="balance ${cost>cfg.sufit?'warn':''}">${balance(cost,cfg.sufit)}${c?'':' w planie'}</div>
          <div class="gauge" aria-hidden="true"><i style="width:${100*Math.min(cfg.sufit/cost,1)}%"></i></div>
          <div class="between"><span>Limit wyjazdu</span><b>${money(cfg.sufit)}</b></div>
          ${note(budgetHint)}${link('koszty','Zobacz koszty','navitem')}`,'budget-mini')}
        ${box(`<div class="block-title"><h2>Plan podróży</h2>${link('podroz','Wszystkie dni')}</div>
          <div class="tiles" aria-label="Wybierz dzień listopada">${D.days.map((d,i)=>`<button type="button" class="tile" data-preview="${i}" aria-pressed="${i===preview}" aria-label="${esc(d.date+' '+names[i])}"><small>${esc(d.dow.slice(0,3))}</small><b>${d.date.split('.')[0]}</b></button>`).join('')}</div>
          <div id="preview-day" aria-live="polite">${dayPreview(B)}</div>`,'calendar-box')}
        ${box(`<div class="block-title"><h2>Do ustalenia</h2>${link('grupa','Wszystkie ('+decisions.length+')')}</div>
          ${decisions.length?decisionRows(decisions.slice(0,4)):note('Wszystkie decyzje zapisane.')}
          ${link('rezerwacje','Terminy rezerwacji','navitem')}`,'todo')}
      </div>`;
  }
  let preview=Math.max(0,D.days.findIndex(d=>d.anniv));
  function dayPreview(B){
    const d=D.days[preview];
    return `<a href="#${dayKey(d)}">${image(heroPhotos[preview],'',false,'180px')}
      <span><b>${names[preview]}</b><span>${activity[preview]}</span><small>${esc(stay(preview,B))} · ok. ${money(d.cost)} za parę</small></span>${icon('small')}</a>`;
  }
  function trend(s){
    const history=Array.from(new Map(s.series.map(x=>[x.day,x.price])));
    const best=s.best;
    const caption=label('Warszawa - Buenos Aires - Warszawa')+'<h2>Jak zmieniała się cena?</h2>';
    if(!best || history.length<2) return caption+note(best?'Potrzeba co najmniej dwóch dni porównywalnych odczytów.':'Brak aktualnego punktu odniesienia dla tych samych rejsów.')+row('finder-buenos','Historia i warunki');
    const prices=history.map(x=>x[1]), lo=Math.min(...prices),hi=Math.max(...prices);
    const start=Date.parse(history[0][0]), span=Date.parse(history.at(-1)[0])-start;
    const pts=history.map(([day,n])=>[12+420*(Date.parse(day)-start)/span,hi===lo?48:83-70*(n-lo)/(hi-lo)]);
    const text=i=>format(history[i][0],{day:'numeric',month:'2-digit'});
    const last=pts.length-1, reading=i=>text(i)+' · '+money(prices[i]);
    return caption+ `<div class="between point">Cena za parę<output id="trip-reading">${reading(last)}</output></div>
      <svg class="chart" viewBox="0 0 444 116" role="group" aria-label="Cena za parę. Przesuwaj wskaźnik lub użyj strzałek.">
      <path d="M12 12H432M12 47H432M12 83H432" stroke="var(--line)" stroke-width="1"/>
      <polyline stroke-width="2.6" points="${pts.join(' ')}"/>
      ${pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4" tabindex="${i===last?0:-1}" aria-label="${reading(i)}" role="img"/>`).join('')}
      <g stroke="none" fill="currentColor" font-size="13"><text y="110">${text(0)}</text><text x="444" text-anchor="end" y="110">${text(last)}</text></g></svg>
      <div class="between"><b>Minimum ${money(lo)}</b>${s.yesterday===null?'':`<b class="${s.yesterday>0?'warn':''}">${s.yesterday>0?'+':''}${money(s.yesterday)} dzień do dnia</b>`}</div>`+
      note(esc(best.nazwa)+' · '+history.length+' dni z porównywalną ceną. Ostatni odczyt '+stamp(best.sprawdzono)+'.');
  }
  function bindChart(){
    const chart=panel.querySelector('.chart');
    if(!chart)return;
    const points=Array.from(chart.querySelectorAll('circle'));
    function show(i){
      points.forEach((p,j)=>p.classList.toggle('highlight',i===j));
      byId('trip-reading').textContent=points[i].getAttribute('aria-label');
    }
    points.forEach((p,i)=>{
      p.onfocus=()=>show(i);
      p.onkeydown=e=>{
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
          e.preventDefault();
          points[i+(e.key==='ArrowLeft'?-1:1)]?.focus();
        }
      };
    });
    chart.onpointermove=e=>{
      const x=new DOMPoint(e.clientX,e.clientY).matrixTransform(chart.getScreenCTM().inverse()).x;
      const dist=points.map(c=>Math.abs(c.cx.baseVal.value-x));
      show(dist.indexOf(Math.min(...dist)));
    };
    chart.onpointerleave=()=>show(points.includes(document.activeElement)?points.indexOf(document.activeElement):points.length-1);
    chart.onfocusout=()=>show(points.length-1);
    show(points.length-1);
  }
  function flights(v,B){
    const {split:s,current:c,limit}=v, main=s.match||s.best;
    const duration=h=>Math.floor(h)+' h'+(h%1?' '+Math.round(h%1*60)+' min':'');
    const cap=limits(B.b,limit).room;
    const verdict=cap<limit && c && c.price>cap?'Wyjazd przekracza budżet.':esc(v.headline);
    const legs=[
      ['Warszawa - Buenos i z powrotem'+(main?`<small>${esc(main.nazwa)} · ${stamp(main.sprawdzono)}</small>`:''),main?money(main.cenaPara):'Brak odczytu'],
      ['Buenos - Mendoza i z powrotem'+(s.domestic!==null?`<small>${stamp(window.__lotyM?.buenos?.krajoweSprawdzono)}</small>`:''),s.domestic!==null?money(s.domestic):'Brak odczytu']
    ];
    if(s.hotelCost!==0)legs.push(['Dodatkowa noc 5-6.11',s.hotelCost===null?'Do wyceny':(s.roomConfirmed?'':'Szac. ')+money(s.hotelCost)]);
    if(s.extra!==null)legs.push(['Dopłaty',money(s.extra)]);
    const splitNote=s.match?'Osobne bilety bez wspólnej ochrony. Przesiadka w Buenos trwa '+duration(s.buffer)+', a pobyt w drodze powrotnej '+duration(s.stop)+'.'+(s.extra===null?' Dopłaty wymagają wyceny.':''):'Brak potwierdzonego zestawu z odpowiednim zapasem na przesiadkę.';
    const report=window.__lotyM?.raport;
    const points=Array.isArray(report?.punkty)?report.punkty.filter(p=>Array.isArray(p)&&p.length===2&&p.every(x=>typeof x==='string')):[];
    const review=v.report.current&&points.length?box(label('Weryfikacja ofert · '+stamp(report.sprawdzono))+
      '<h2>'+esc(report.werdykt||'Raport lotów')+'</h2>'+
      points.map(([title,text])=>'<details><summary>'+esc(title)+'</summary>'+note(esc(text))+'</details>').join('')):'';
    const scenarios=['Jeden bilet','Bilet z kompromisem','Buenos + krajowe','Osobno Mendoza - Buenos'];
    const variants=scenarios.map(name=>{
      const item=v.options.find(x=>x.name===name);
      return [name,item?amount(item,item.price):'Brak wyceny'];
    });
    return title('Loty z Warszawy')+note('Wylot 4.11 od 16:00 lub 5.11. Powrót 13.11 od 16:00 po minimum 24 h w Buenos. Warszawa do 14.11. Dwie osoby z podręcznym.')+
      two(box(label(c?esc(c.name)+' · za parę':'Cała trasa · za parę')+`<h2>${verdict}</h2>
        <div class="prices"><strong>${c?amount(c):'Brak sumy'}</strong> Limit ${money(limit)}</div>`+
        (c?'<p class="delta">'+(c.price>limit?money(c.price-limit)+' ponad limit':money(limit-c.price)+' do limitu')+'</p>':'')+
        (cap<limit?note('Przy tym wariancie pobytu na loty zostaje '+money(cap)+'.'):'')+'<h3>Wariant na dwóch biletach</h3>'+table(legs)+note(splitNote)+
        actions(link('finder-buenos','Otwórz monitoring','primary'),link('koszty','Cały budżet'))),
        box(trend(s)+note('Przy cenie do '+money(rules.buenos.sygnalPara)+' za samo Buenos sprawdzamy krajowe. Limit kompletu to '+money(limit)+'.')+row('dzien-12','Pobyt w Buenos Aires'),'next'))+
      (window.UcoFinder?.comparison?box(window.UcoFinder.comparison(window.__lotyM,window.__ucoScan,rules.buenos,s).outerHTML):'')+
      two(box('<h2>Warianty zakupu</h2>'+table(variants)+row('kombinacje','Porównanie połączeń')),
        box('<h2>Narzędzia monitora</h2>'+row('wyszukiwarka','Wyszukiwarka i raport')+row('finder-promos','Promocje i fora')+row('finder-plan','Formularze linii')+row('kalk','Kalkulator oferty')+row('loty','Wszystkie narzędzia lotów')))+review;
  }
  function plan(v,B){
    return title('Od Andów po Palermo')+note('Wybierz dzień, aby zobaczyć jego program, nocleg i wydatki dla pary.')+tiles()+
      two(box('<h2>Gdzie śpimy</h2>'+P.etapy.map((a,i)=>row(dayKey(D.days[[0,3,6][i]]),['6-9.11 · Chacras de Coria','9-12.11 · Valle de Uco','12-13.11 · Buenos Aires'][i],esc(B.o.hotele[i])+' · '+a.noce+(a.noce===1?' noc':' noce'))).join('')+note('Wybrany wariant. Pokoje i ceny czekają na potwierdzenie.')+row('plan','Szczegółowy program')),
        box('<h2>Przed drogą</h2>'+row('trasa','Mapa przejazdów')+row('hotele','Wszystkie hotele')+row('buenos','Buenos Aires')+row('przygotowania','Bagaż i przygotowania')+row('galeria','Galeria zdjęć')+'<a class="navitem" href="plan.ics" download>Kalendarz podróży (.ics) ↓</a>','next'));
  }
  function day(i,B){
    const d=D.days[i];
    const rail=`<nav class="rail" aria-label="Plan podróży"><a href="#podroz">${icon('podroz')}Przegląd trasy</a>
      ${D.days.map((x,j)=>`<a href="#${dayKey(x)}" class="${x.anniv?'ann':''}" ${i===j?'aria-current="date"':''}><time>${esc(x.date)}</time>${names[j]}</a>`).join('')}</nav>`;
    const step=(j,prev)=>D.days[j]?`<a class="${prev?'prev':''}" href="#${dayKey(D.days[j])}" aria-label="${prev?'Poprzedni':'Następny'} dzień">${icon('arrow')}</a>`:'';
    return `<div class="guide">${rail}<article><div class="between trip-top"><div>${label(esc(d.dow)+' · '+esc(d.date)+'.2027')}${title(names[i])}</div>
      <div class="keys">Zmień dzień ${step(i-1,true)}${step(i+1,false)}</div></div>
      ${two(box(label(esc(d.title))+`<p class="story">${esc(d.krotko?d.krotko.replace(/^Nocleg[^.]+\.\s*/,''):d.text)}</p>`+
        table([['Nocleg',esc(stay(i,B))],['Wydatki dnia za parę',money(d.cost)]])+note('Szacunek bez noclegu, lotów i busa. Pełny opis dnia przedstawia wariant bazowy.')+
        actions(link(fullDay(d),'Szczegóły dnia','primary'),link('trasa','Mapa przejazdów'))),
        `<aside><figure>${image(heroPhotos[i],'day-photo')}<figcaption>${credit(heroPhotos[i])}</figcaption></figure>
          ${row('rezerwacje','Terminy rezerwacji')}${row('koszty','Sprawdź koszt wyjazdu')}${i>5?row('przeloty','Loty i przesiadki'):''}</aside>`)}
      </article></div>`;
  }
  function costs(v,B){
    const b=B.b, c=v.current;
    const select=(id,text,opts,val)=>`<label>${text}<select id="${id}">${opts.map(([k,t])=>`<option value="${k}" ${k===val?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
    const list=[['Loty',b.loty],['Noclegi',b.nocleg],['Bus i transfery',b.auto_transfery],['Jedzenie',b.jedzenie],['Wycieczki i bilety',b.wycieczki_bilety],['Rezerwa',b.rezerwa],['Dodatki',b.upgrade],['Własne koszty',b.wlasne]];
    const choices=D.hotels.map((hotel,i)=>{
      const total=calc(hotel,B.np).razem;
      return `<button id="trip-hotel-${i}" class="choice" data-hotel="${i}" aria-pressed="${i===B.cur}">${hotels[i]}<b class="${total>cfg.sufit?'warn':''}">${money(total)}</b></button>`;
    }).join('');
    return title('Koszt dla jednej pary')+note('Zmiany zapisują się w tej przeglądarce i uwzględniają ustawienia pełnego kalkulatora.')+
      two(box(`<div class="switch">${select('trip-count','Liczba par',P.grupa.opcje.map(n=>[n,n+' pary']),B.np)}
        ${select('trip-variant','Hotele',hotels.map((n,i)=>[i,n]),B.cur)}</div>
        ${label('Plan · limit wyjazdu '+money(cfg.sufit))}<div class="prices"><strong>${money(b.razem)}</strong><b class="${b.razem>cfg.sufit?'warn':''}">${balance(b.razem,cfg.sufit)}</b></div>
        ${table(list.filter(x=>x[1]!==null && x[1]!==0).map(([k,n])=>[k,money(n)]))}
        ${note('Maksymalnie na loty przy wybranych kosztach: '+money(limits(b,v.limit).room)+'.')}
        ${label('Przy ostatnich cenach lotów')}<h2>${c?amount(c,calc(B.o,B.np,c.price).razem):'Brak świeżej sumy'}</h2>
        ${note(esc(v.headline))}${link('przeloty','Zobacz wycenę lotów')}`),
        box('<div class="between"><h2>Porównaj hotele</h2><button id="simulate">'+icon('settings')+'Symuluj</button></div>'+note('Koszt całego wyjazdu z lotami za '+money(b.loty)+' za parę. Limit lotów wynosi '+money(v.limit)+'.'+(b.loty>v.limit?' Symulacja powyżej limitu. Nie kupujemy.':''))+
          '<div class="variants">'+choices+'</div>'+note('Każdy wariant obejmuje noc w Palermo. Sprawdź polisę, dojazdy, wybór miejsc i eSIM.')+
          row('budzet','Pełny budżet i scenariusze lotów')+row('own-costs','Własne wyceny')+row('upgrade','Wybierz dodatki')+row('grupa','Uzgodnij wariant z grupą'),'next'));
  }
  function group(){
    const left=pending(),saved=P.decyzje.filter(x=>x.stan!=='zamknieta' && done(x.id));
    return title('Ustalenia i rezerwacje')+note('Wybierz sprawę, żeby zapisać decyzję w tej przeglądarce. Odpowiedzi innych par są w ankiecie.')+
      two(box('<h2>Do ustalenia ('+left.length+')</h2>'+decisionRows(left)+
        (saved.length?'<h3>Zapisane na tym urządzeniu</h3>'+decisionRows(saved):'')+
        actions('<a class="primary" href="skrot.html">Ankieta dla par '+icon('arrow')+'</a>',link('decyzje','Wszystkie decyzje'))),
      box('<h2>Rezerwacje</h2>'+note('Przed zakupem lotów wybieraj tylko oferty z bezpłatną anulacją. Zaznaczenie zapisuje lokalny status zadania.')+
        P.rezerwacje.map((x,i)=>`<div class="reserve"><input type="checkbox" aria-label="${esc(x.k)}" id="trip-book-${i}" data-book="${i}" ${document.querySelector('[data-r="'+i+'"]')?.checked?'checked':''}>
          <details><summary>${esc(x.k)}<small>${shortDate(x.od)} - ${shortDate(x.do)} ${x.do.slice(0,4)}</small></summary>${note(esc(x.krotko))}</details></div>`).join('')+
        row('rezerwacje','Pełna lista rezerwacji')+row('os','Oś czasu i zadania')+row('decyzje','Płatności i podsumowanie dla par'),'next'));
  }
  // Previews do not change the stored plan. Decisions are committed only by the explicit save action.
  const sheet=document.createElement('dialog');
  sheet.className='trip-ui editor';
  sheet.setAttribute('aria-labelledby','sheet-title');
  app.before(sheet);
  function openSheet(title,body){
    sheet.innerHTML=`<div class="between"><h2 id="sheet-title">${title}</h2><button aria-label="Zamknij" data-close>${icon('close')}</button></div>${body}`;
    sheet.showModal();
  }
  function simulate(){
    const B=budget(),limit=cfg.okazja*2;
    const select=(id,label,options,selected)=>`<label>${label}<select id="${id}">${options.map(([k,t])=>`<option value="${k}" ${k===selected?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
    openSheet('Ile możemy zapłacić za loty?',`
      ${note('Symulacja dla pary. Zmiany tutaj nie nadpisują planu ani ustaleń grupy.')}
      <div class="switch">${select('try-pairs','Liczba par',P.grupa.opcje.map(n=>[n,n+' pary']),B.np)}
      ${select('try-hotels','Wariant hoteli',hotels.map((t,i)=>[i,t]),B.cur)}</div>
      <label>Cena wszystkich lotów za parę
        <output id="try-fare"></output>
        <input aria-label="Cena wszystkich lotów za parę w złotych" id="try-price" type="range" min="0" max="${limit*2}" step="50" value="${limit}">
      </label>
      <div id="try-result" aria-live="polite"></div>
      ${actions(link('koszty','Otwórz mój budżet','primary'),'<button data-close>Zamknij</button>')}`);
    function recalculate(){
      const fare=+byId('try-price').value;
      const b=calc(D.hotels[+byId('try-hotels').value],+byId('try-pairs').value,fare);
      const {room,available,fixed}=limits(b,limit);
      byId('try-fare').textContent=money(fare);
      byId('try-result').innerHTML=table([['Pobyt, transport i rezerwa',money(fixed)],['Cała podróż',money(b.razem)],['Budżet '+money(cfg.sufit),balance(b.razem,cfg.sufit)]])+
        `<div class="estimate"><small>Maksymalna cena lotów dla pary</small><b>${money(room)}</b>
        ${note(available<0?'Koszt pobytu już przekracza budżet.':fare>limit?'Cena lotów przekracza stały limit '+money(limit)+'.':fare>room?'Przy lotach za '+money(fare)+' wyjazd przekracza budżet.':'Ten wariant mieści się w obu limitach.')}</div>`;
    }
    sheet.oninput=recalculate;recalculate();
  }
  function choose(id){
    const x=P.decyzje.find(item=>item.id===id);
    const original=byId('dec-'+id);
    const choices=Array.from(original.querySelectorAll('input'));
    const current=choices.findIndex(c=>c.checked);
    const checkbox=x.wybor===false;
    openSheet(esc(x.t),`
      ${note('Termin ustalenia to '+date(x.do)+'. Zapis tylko na tym urządzeniu.'+(id==='pary'||id==='hotele'?' Wybór zmienia też budżet.':''))}
      <form>${(checkbox?[['Ustalone',x.rek]]:x.opcje).map(([name,detail],i)=>
        `<label class="pick-option"><input type="${checkbox?'checkbox':'radio'}" name="picked" value="${i}" ${i===current?'checked':''} ${checkbox?'':'required'}>
          <span>${esc(name)}<small>${esc(detail)}</small></span></label>`).join('')}
        ${actions('<button class="primary" type="submit">Zapisz wybór</button>',link('dec-'+id,'Szczegóły decyzji'))}
      </form>`);
    sheet.oninput=null;
    sheet.querySelector('form').onsubmit=e=>{
      e.preventDefault();
      const chosen=sheet.querySelector('input:checked');
      sheet.close();
      if(checkbox){if(!!chosen!==choices[0].checked)choices[0].click()}
      else choices[+chosen.value].click();
      update();
      const next=panel.querySelector('.decision');
      if(next)next.focus({preventScroll:true});
    };
  }
  sheet.onclick=e=>{if(e.target.closest('[data-close],a'))sheet.close()};
  const pages={start:home,przeloty:flights,podroz:plan,koszty:costs,grupa:group};
  if(getComputedStyle(heading).display!=='none'){
    heading.remove(); panel.remove(); search.remove(); return;
  }
  const query=search.querySelector('input'), results=byId('trip-results');
  let active='',dayIndex=-1,previous='',selected=-1;
  function markup(){
    const B=budget(),monitor=window.__lotyM;
    const v=window.UcoFlights.projection(monitor,rules,cfg);
    const status=monitor?.raport?.sprawdzono?(v.report.current?'Raport lotów':'Raport archiwalny')+' · '+stamp(monitor.raport.sprawdzono):
      monitor===undefined?'Wczytuję zapisane ceny…':monitor===null?'Nie udało się odczytać monitora':'Brak raportu lotów';
    const refresh=byId('finder-refresh')?'<button id="trip-refresh" title="Pobierz zapisany raport bez uruchamiania skanu">Odśwież dane</button>':'';
    const html=`<div class="top"><div><b>${menu[active]}</b><span role="status">${status}${refresh}</span></div>
      <div><button id="trip-index">Wszystkie sekcje</button><a href="skrot.html">${icon('grupa')}Ankieta dla par</a></div></div>
      ${dayIndex>=0?day(dayIndex,B):pages[active](v,B)}
      <div class="end"><a href="#trasa">Mapa</a><a href="#hotele">Hotele</a><a href="#buenos">Buenos Aires</a><a href="#przygotowania">Przygotowania</a><a href="#galeria">Galeria</a>
      <a href="plan.ics" download>Kalendarz (.ics)</a><a href="#trip-tools">Druk i źródła</a><a href="../index.html#/">Archiwum kierunków</a>
      <details><summary>Autorzy zdjęć i licencje</summary>${[cover,...heroPhotos,...D.days.map(d=>d.img)].map(p=>'<p>'+credit(p)+'</p>').join('')}</details></div>`;
    return html;
  }
  function update(){
    if(!active)return;
    const html=markup();
    if(html===previous)return;
    const focus=content.contains(document.activeElement)?document.activeElement.id:'';
    const opened=Array.from(content.querySelectorAll('details'),x=>x.open);
    content.innerHTML=html; previous=html;
    content.querySelectorAll('details').forEach((el,i)=>{if(opened[i])el.open=true});
    if(focus)byId(focus)?.focus({preventScroll:true});
    bindChart();
  }
  app.querySelector('footer').id='trip-tools';
  function navigate(){
    if(sheet.open)sheet.close();
    const id=location.hash.slice(1)||'start', target=byId(id);
    const available=wide.matches;
    document.body.classList.toggle('has-trip',available);
    dayIndex=D.days.findIndex(d=>dayKey(d)===id);
    active=available?(dayIndex>=0?'podroz':Object.hasOwn(pages,id)?id:''):'';
    const wasHidden=document.body.classList.contains('trip-summary');
    document.body.classList.toggle('trip-summary',!!active);
    const section=target?.closest('section.blk')?.id;
    const leavingDetail=document.body.classList.contains('trip-detail');
    const standalone=available && Object.hasOwn(localMenu,id);
    document.body.classList.toggle('trip-detail',standalone);
    app.querySelector('.trip-visible')?.classList.remove('trip-visible');
    if(standalone)target.classList.add('trip-visible');
    const current=active||(Object.hasOwn(localMenu,section)?section:null)||({loty:'przeloty',budzet:'koszty',decyzje:'grupa',plan:'podroz',trasa:'podroz',hotele:'podroz',buenos:'podroz',galeria:'podroz',przygotowania:'podroz'})[section];
    heading.querySelectorAll('nav a').forEach(a=>{
      if(a.hash==='#'+current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    });
    document.querySelector('.skip').onclick=active?e=>{e.preventDefault();panel.focus();window.scrollTo(0,0)}:null;
    document.title=(dayIndex>=0?names[dayIndex]:menu[current]||localMenu[current]||'Valle de Uco')+' · Argentyna 2027';
    if(active){
      if(!wasHidden||panel.dataset.route!==id){previous='';content.replaceChildren()}
      panel.dataset.route=id;
      update();
      panel.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
    }else{
      if(search.open)search.close();
      if(wasHidden){previous='';content.replaceChildren()}
      if(wasHidden||id==='trasa')window.dispatchEvent(new Event('uco-map-visible'));
      if(!available && Object.hasOwn(aliases,id))byId(aliases[id])?.scrollIntoView({behavior:'instant'});
      else if(available && target && (wasHidden||leavingDetail||id==='pelny-plan')){
        target.scrollIntoView({behavior:'instant'});
        if(leavingDetail)requestAnimationFrame(()=>{
          if(location.hash==='#'+id)target.scrollIntoView({behavior:'instant'});
        });
      }
    }
  }
  const norm=t=>t.toLowerCase().replaceAll('ł','l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  function filter(){
    selected=-1;
    const words=norm(query.value).replace(/^0(?=\d\.)/,'').split(/\s+/);
    results.innerHTML=directory.filter(item=>words.every(w=>norm(item.join(' ')).includes(w)))
      .map(([id,t,s])=>row(id,esc(t),esc(s))).join('')||note('Brak wyników. Spróbuj nazwy miejsca, dnia lub hotelu.');
    results.scrollTop=0;
  }
  function find(){
    query.value='';filter();search.showModal();query.focus();
  }
  byId('trip-theme').onclick=()=>byId('theme').click();
  byId('trip-find').onclick=find;
  query.oninput=filter;
  search.querySelector('button').onclick=()=>search.close();
  results.onclick=e=>{if(e.target.closest('a'))search.close()};
  panel.onchange=e=>{
    if(e.target.hasAttribute('data-book')){
      const original=document.querySelector('[data-r="'+e.target.dataset.book+'"]');
      if(original && original.checked!==e.target.checked)original.click();
      update();
    }
    if(e.target.id==='trip-count')setPairs(+e.target.value);
    if(e.target.id==='trip-variant')setHotel(+e.target.value);
  };
  let lastRead=Date.now();
  function refreshPrices(){
    const source=byId('finder-refresh');
    if(!source || source.disabled)return;
    const trigger=byId('trip-refresh');
    if(trigger){trigger.disabled=true;trigger.textContent='Pobieram…'}
    source.click();
  }
  window.addEventListener('uco-prices',()=>{
    if(active==='przeloty')queueMicrotask(update);
    lastRead=Date.now();
    const trigger=byId('trip-refresh');
    if(trigger?.disabled){trigger.disabled=false;trigger.textContent=window.__lotyM?'Odświeżono · sprawdź ponownie':'Spróbuj ponownie'}
  });
  panel.onclick=e=>{
    if(e.target.closest('#simulate'))simulate();
    const pick=e.target.closest('[data-pick]');
    if(pick)choose(pick.dataset.pick);
    const tile=e.target.closest('[data-preview]');
    if(tile){
      preview=+tile.dataset.preview;
      panel.querySelectorAll('[data-preview]').forEach(x=>x.setAttribute('aria-pressed',String(x===tile)));
      byId('preview-day').innerHTML=dayPreview(budget());
    }
    if(e.target.closest('#trip-refresh'))refreshPrices();
    const button=e.target.closest('[data-hotel]');
    if(button)setHotel(+button.dataset.hotel);
    if(e.target.closest('#trip-index'))find();
  };
  document.addEventListener('keydown',e=>{
    if(!wide.matches||sheet.open||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!byId('lb').hidden)return;
    if(search.open){
      if(e.target!==query)return;
      const found=[...results.querySelectorAll('a')];
      if(!found.length)return;
      if(e.key==='Enter'){e.preventDefault();found[Math.max(0,selected)].click()}
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault();
        const step=e.key==='ArrowDown'?1:-1;
        selected=selected<0?(step===1?0:found.length-1):(selected+step+found.length)%found.length;
        found.forEach((a,i)=>a.classList.toggle('selected',i===selected));
        found[selected].scrollIntoView({block:'nearest'});
      }
      return;
    }
    if(e.target.closest('input,select,textarea,[contenteditable]'))return;
    if(e.key==='/'){e.preventDefault();find()}
    if(active && dayIndex>=0 && ['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();const next=D.days[dayIndex+(e.key==='ArrowLeft'?-1:1)];
      if(next)location.hash=dayKey(next);
    }
  });
  document.addEventListener('click',e=>{
    const a=e.target.closest('.trip-ui a[href^="#"]');
    if(a && a.hash===location.hash && active){e.preventDefault();navigate()}
  });
  // Unhide detailed targets before the original handler opens their tabs and details.
  window.addEventListener('hashchange',navigate,true);
  wide.addEventListener('change',navigate);
  window.addEventListener('pageshow',update);
  function resume(){
    if(!active||document.hidden)return;
    update();
    if(Date.now()-lastRead>30*60*1000)refreshPrices();
  }
  document.addEventListener('visibilitychange',resume);
  setInterval(resume,30*60*1000);
  navigate();
  return {update};
}};
