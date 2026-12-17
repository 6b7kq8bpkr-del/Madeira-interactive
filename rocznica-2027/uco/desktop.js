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
  const menu = {start:'Start',przeloty:'Loty',podroz:'Plan',koszty:'Koszty',grupa:'Grupa'};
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
  heading.innerHTML=`<div class="frame toolbar">
<a href="#start" class="brand"><svg viewBox="0 0 48 36" aria-hidden="true"><circle cx="30" cy="10" r="7" stroke="none" fill="#d26940"/><path d="M2 28 16 7l13 21m-9 0 11-16 14 16M3 32h42M10 16l5 2 4-5m10 3 4 3 3-1" stroke-width="2.4"/></svg><span>Argentyna <span class="year">2027</span></span></a>
    <nav aria-label="Główne widoki">${Object.entries(menu).map(([k,t])=>`<a href="#${k}">${icon(k)}${t}</a>`).join('')}</nav>
    <div class="tools-right"><button id="trip-find">${icon('find')} Szukaj <kbd>/</kbd></button>
    <button id="trip-theme" aria-label="Przełącz jasny lub ciemny motyw" title="Zmień motyw">${byId('theme').innerHTML}</button></div>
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
      ${image(d.img,'',false,'12vw')}<small>${esc(d.date)} · ${esc(d.dow)}</small><b>${names[i]}</b></a>`).join('')+'</div>';
  }
  function home(view,B){
    const {current:c,limit,headline,split}=view;
    const cost=c?calc(B.o,B.np,c.price).razem:B.b.razem;
    const status=!c?(split.signal?'Sprawdź Buenos':'Brak kompletu'):c.price>limit?'Czekamy':'Do sprawdzenia';
    const decisions=pending(), first=decisions[0]?.do;
    const nearest=decisions.filter(x=>x.do===first);
    const all=nearest.map(x=>link('dec-'+x.id,esc(x.t),'decision')).join('');
    const priceNote = c ? (c.price>limit ? money(c.price-limit)+' ponad limit '+money(limit) : esc(headline)) : esc(headline);
    return `<section class="panorama">${image(D.hero,'',true,'100vw')}
      ${label('20. rocznica ślubu · 7 nocy')}${title('Valle de Uco i Buenos Aires')}
      <p>Wylot 4 lub 5 listopada 2027 · w Warszawie 14 listopada</p>${link('dzien-10','10.11 · Dzień rocznicy','annlink')}</section>
      <div class="board">
      ${box(`<div><div class="between">${label('Loty dla pary','przeloty')}<span class="hold">${status}</span></div>
        <strong>${c?amount(c):'Limit '+money(limit)}</strong><div class="delta">${priceNote}</div>
        ${note(c?(c.name==='Buenos + krajowe'?'Warszawa - Buenos Aires - Mendoza i powrót':esc(c.name))+' · z podręcznym. '+(c.minimum?'Osobne bilety. Dopłaty do sprawdzenia.':c.verified?'Potwierdź dostępność u linii.':'Sprawdź warunki oferty.'):
          split.best?'Samo Buenos Aires: '+money(split.best.cenaPara)+' za parę.':'Bez świeżej ceny nie podejmujemy decyzji.')}</div>${link('przeloty','Porównaj loty','primary')}`,'fares')}
      ${box(`<div>${label(c?'Cały wyjazd · za parę':'Plan wyjazdu · za parę','koszty')}
        <strong>${c?amount(c,cost):money(cost)}</strong><div class="delta ${cost>cfg.sufit?'warn':''}">${balance(cost,cfg.sufit)} · limit ${money(cfg.sufit)}</div>
        ${note('Plan z lotami za '+money(B.b.loty)+' wynosi <b>'+money(B.b.razem)+'</b>.<br>'+B.np+' pary · '+hotels[B.cur])}</div>
        ${link('koszty','Porównaj koszty','navitem')}`)}
      ${box(`<div>${label('Najbliższe decyzje','grupa')}<h2>${first?'Do '+date(first):'Wszystko ustalone'}</h2>
        <div class="decisions">${all}</div></div>${link('grupa','Ustalenia i rezerwacje','navitem')}`,'next')}
      </div><div class="between section"><h2>Osiem dni w Argentynie</h2>${link('podroz','Cały plan')}</div>${tiles()}`;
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
  function flights(v){
    const {split:s,current:c,limit}=v, main=s.match||s.best;
    const duration=h=>Math.floor(h)+' h'+(h%1?' '+Math.round(h%1*60)+' min':'');
    const legs=[
      ['Warszawa - Buenos i z powrotem'+(main?`<small>${esc(main.nazwa)} · ${stamp(main.sprawdzono)}</small>`:''),main?money(main.cenaPara):'Brak odczytu'],
      ['Buenos - Mendoza i z powrotem'+(s.domestic!==null?`<small>${stamp(window.__lotyM?.buenos?.krajoweSprawdzono)}</small>`:''),s.domestic!==null?money(s.domestic):'Brak odczytu']
    ];
    if(s.extra!==null)legs.push(['Dopłaty',money(s.extra)]);
    const splitNote=s.match?'Osobne bilety bez wspólnej ochrony. Przesiadka w Buenos trwa '+duration(s.buffer)+', a pobyt w drodze powrotnej '+duration(s.stop)+'.'+(s.extra===null?' Dopłaty wymagają wyceny.':''):'Brak potwierdzonego zestawu z odpowiednim zapasem na przesiadkę.';
    const scenarios=['Jeden bilet','Bilet z kompromisem','Buenos + krajowe','Osobno Mendoza - Buenos'];
    const variants=scenarios.map(name=>{
      const item=v.options.find(x=>x.name===name);
      return [name,item?amount(item,item.price):'Brak wyceny'];
    });
    return title('Loty z Warszawy')+note('Wylot 4.11 po 20:00 lub 5.11. Powrót z Buenos 13.11 od 18:00. W Warszawie do 14.11. Dwie osoby z podręcznym.')+
      two(box(label(c?esc(c.name)+' · za parę':'Cała trasa · za parę')+`<h2>${esc(v.headline)}</h2>
        <div class="prices"><strong>${c?amount(c):'Brak sumy'}</strong> Limit ${money(limit)}</div>`+
        (c?'<p class="delta">'+(c.price>limit?money(c.price-limit)+' ponad limit':money(limit-c.price)+' do limitu')+'</p>':'')+
        '<h3>Wariant na dwóch biletach</h3>'+table(legs)+note(splitNote)+
        actions(link('finder-buenos','Otwórz monitoring','primary'),link('koszty','Cały budżet'))),
        box(trend(s)+note('Przy cenie do '+money(rules.buenos.sygnalPara)+' za samo Buenos sprawdzamy krajowe. Limit kompletu to '+money(limit)+'.')+row('dzien-12','Pobyt w Buenos Aires'),'next'))+
      two(box('<h2>Warianty zakupu</h2>'+table(variants)+row('kombinacje','Porównanie połączeń')),
        box('<h2>Narzędzia monitora</h2>'+row('wyszukiwarka','Wyszukiwarka i raport')+row('finder-promos','Promocje i fora')+row('finder-plan','Formularze linii')+row('kalk','Kalkulator oferty')+row('loty','Wszystkie narzędzia lotów')));
  }
  function plan(){
    return title('Od Andów po Palermo')+note('Wybierz dzień, aby zobaczyć jego program, nocleg i wydatki dla pary.')+tiles()+
      two(box('<h2>Gdzie śpimy</h2>'+P.etapy.map((a,i)=>row(dayKey(D.days[[0,3,6][i]]),['6-9.11 · Chacras de Coria','9-12.11 · Valle de Uco','12-13.11 · Buenos Aires'][i],esc(a.hotel)+' · '+a.noce+(a.noce===1?' noc':' noce'))).join('')+note('Wariant bazowy. Pokoje i ceny czekają na potwierdzenie.')+row('plan','Szczegółowy program')),
        box('<h2>Przed drogą</h2>'+row('trasa','Mapa przejazdów')+row('hotele','Wszystkie hotele')+row('buenos','Buenos Aires')+row('przygotowania','Bagaż i przygotowania')+row('galeria','Galeria zdjęć')+'<a class="navitem" href="plan.ics" download>Kalendarz podróży (.ics) ↓</a>','next'));
  }
  function day(i){
    const d=D.days[i];
    const rail=`<nav class="rail" aria-label="Plan podróży"><a href="#podroz">${icon('podroz')}Przegląd trasy</a>
      ${D.days.map((x,j)=>`<a href="#${dayKey(x)}" class="${x.anniv?'ann':''}" ${i===j?'aria-current="date"':''}><time>${esc(x.date)}</time>${names[j]}</a>`).join('')}</nav>`;
    const step=(j,prev)=>D.days[j]?`<a class="${prev?'prev':''}" href="#${dayKey(D.days[j])}" aria-label="${prev?'Poprzedni':'Następny'} dzień">${icon('arrow')}</a>`:'';
    return `<div class="guide">${rail}<article><div class="between trip-top"><div>${label(esc(d.dow)+' · '+esc(d.date)+'.2027')}${title(names[i])}</div>
      <div class="keys">Zmień dzień ${step(i-1,true)}${step(i+1,false)}</div></div>
      ${two(box(label(esc(d.title))+`<p class="story">${esc(d.krotko||d.text)}</p>`+
        table([['Nocleg',esc(d.noc)],['Wydatki dnia za parę',money(d.cost)]])+note('Szacunek bez noclegu, lotów i busa. Program uwzględnia bazowy wariant hoteli.')+
        actions(link(fullDay(d),'Szczegóły dnia','primary'),link('trasa','Mapa przejazdów'))),
        `<aside><figure>${image(d.img,'day-photo')}<figcaption>${credit(d.img)}</figcaption></figure>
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
        ${label('Przy ostatnich cenach lotów')}<h2>${c?amount(c,calc(B.o,B.np,c.price).razem):'Brak świeżej sumy'}</h2>
        ${note(esc(v.headline))}${link('przeloty','Zobacz wycenę lotów')}`),
        box('<h2>Porównaj hotele</h2>'+note('Koszt całego wyjazdu z lotami za '+money(b.loty)+' za parę. Limit lotów wynosi '+money(v.limit)+'.'+(b.loty>v.limit?' Symulacja powyżej limitu. Nie kupujemy.':''))+
          '<div class="variants">'+choices+'</div>'+note('Każdy wariant obejmuje noc w Palermo. Sprawdź polisę, dojazdy, wybór miejsc i eSIM.')+
          row('budzet','Pełny budżet i scenariusze lotów')+row('own-costs','Własne wyceny')+row('upgrade','Wybierz dodatki')+row('grupa','Uzgodnij wariant z grupą'),'next'));
  }
  function group(){
    const pendingList=pending();
    return title('Ustalenia grupy')+note('Wybory na tym urządzeniu są lokalne. Wspólne odpowiedzi par znajdziesz w ankiecie.')+
      two(box('<h2>Otwarte decyzje</h2>'+(pendingList.map(x=>row('dec-'+x.id,esc(x.t),date(x.do))).join('')||note('Wszystko ustalone.'))+
        actions('<a class="primary" href="skrot.html">Ankieta dla par '+icon('arrow')+'</a>',link('decyzje','Wszystkie decyzje'))),
      box('<h2>Co rezerwować</h2>'+note('Do zakupu biletów tylko z bezpłatną anulacją.')+
        P.rezerwacje.map((x,i)=>`<details><summary>${esc(x.k)}${document.querySelector('[data-r="'+i+'"]')?.checked?' · odhaczone':''}</summary>
          <p>${date(x.od)} - ${date(x.do)}</p>${note(esc(x.krotko))}</details>`).join('')+
        row('rezerwacje','Pełna lista rezerwacji')+row('os','Oś czasu i zadania')+row('decyzje','Płatności i podsumowanie dla par'),'next'));
  }
  const pages={start:home,przeloty:flights,podroz:plan,koszty:costs,grupa:group};
  if(getComputedStyle(heading).display!=='none'){
    heading.remove(); panel.remove(); search.remove(); return;
  }
  const query=search.querySelector('input'), results=byId('trip-results');
  let active='',dayIndex=-1,previous='',selected=-1;
  function update(){
    if(!active)return;
    const B=budget(),monitor=window.__lotyM;
    const v=window.UcoFlights.projection(monitor,rules,cfg);
    const status=monitor?.raport?.sprawdzono?(v.report.current?'Raport lotów':'Raport archiwalny')+' · '+stamp(monitor.raport.sprawdzono):
      monitor===undefined?'Wczytuję zapisane ceny…':monitor===null?'Nie udało się odczytać monitora':'Brak raportu lotów';
    const refresh=byId('finder-refresh')?'<button id="trip-refresh" title="Pobierz zapisany raport bez uruchamiania skanu">Odśwież dane</button>':'';
    const html=`<div class="top"><span role="status">${status}${refresh}</span><div>
      <a href="skrot.html">Ankieta dla par</a> · <a href="#pelny-plan">Pełny plan</a> · <button id="trip-index">Wszystkie sekcje</button></div></div>
      ${dayIndex>=0?day(dayIndex):pages[active](v,B)}
      <div class="end"><a href="#trasa">Mapa</a><a href="#hotele">Hotele</a><a href="#buenos">Buenos Aires</a><a href="#przygotowania">Przygotowania</a><a href="#galeria">Galeria</a>
      <a href="plan.ics" download>Kalendarz (.ics)</a><a href="#trip-tools">Druk i źródła</a><a href="../index.html#/">Archiwum kierunków</a>
      <details><summary>Autorzy zdjęć i licencje</summary>${[D.hero,...D.days.map(d=>d.img)].map(p=>'<p>'+credit(p)+'</p>').join('')}</details></div>`;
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
    const id=location.hash.slice(1)||'start', target=byId(id);
    const available=wide.matches;
    document.body.classList.toggle('has-trip',available);
    dayIndex=D.days.findIndex(d=>dayKey(d)===id);
    active=available?(dayIndex>=0?'podroz':Object.hasOwn(pages,id)?id:''):'';
    const wasHidden=document.body.classList.contains('trip-summary');
    document.body.classList.toggle('trip-summary',!!active);
    const section=target?.closest('section.blk')?.id;
    const current=active||({loty:'przeloty',budzet:'koszty',decyzje:'grupa',plan:'podroz',trasa:'podroz',hotele:'podroz',buenos:'podroz',galeria:'podroz',przygotowania:'podroz'})[section];
    heading.querySelectorAll('nav a').forEach(a=>{
      if(a.hash==='#'+current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    });
    document.querySelector('.skip').onclick=active?e=>{e.preventDefault();panel.focus();window.scrollTo(0,0)}:null;
    document.title=(dayIndex>=0?names[dayIndex]:menu[current]||'Valle de Uco')+' · Argentyna 2027';
    if(active){
      if(!previous||!wasHidden||panel.dataset.route!==id){previous='';content.replaceChildren()}
      panel.dataset.route=id;
      update();
      panel.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
    }else{
      if(search.open)search.close();
      if(wasHidden){previous='';content.replaceChildren()}
      if(wasHidden)window.dispatchEvent(new Event('uco-map-visible'));
      if(!available && Object.hasOwn(aliases,id))byId(aliases[id])?.scrollIntoView({behavior:'instant'});
      else if(available && target && (wasHidden||id==='pelny-plan'))target.scrollIntoView({behavior:'instant'});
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
    lastRead=Date.now();
    const trigger=byId('trip-refresh');
    if(trigger?.disabled){trigger.disabled=false;trigger.textContent=window.__lotyM?'Odświeżono · sprawdź ponownie':'Spróbuj ponownie'}
  });
  panel.onclick=e=>{
    if(e.target.closest('#trip-refresh'))refreshPrices();
    const button=e.target.closest('[data-hotel]');
    if(button)setHotel(+button.dataset.hotel);
    if(e.target.closest('#trip-index'))find();
  };
  document.addEventListener('keydown',e=>{
    if(!wide.matches||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!byId('lb').hidden)return;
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
