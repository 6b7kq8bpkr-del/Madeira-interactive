/* Wspólna ocena ofert dla strony i kontroli raportu. Bez sieci i bez zakupów. */
(function (root) {
  'use strict';
  const finite = x => typeof x === 'number' && Number.isFinite(x);
  const stamp = x => typeof x === 'string' && /T\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?(?:Z|[+-]\d\d:\d\d)$/.test(x) ? Date.parse(x) : NaN;
  const hours = (a, b) => (stamp(b) - stamp(a)) / 36e5;
  const date = (x, zone) => new Intl.DateTimeFormat('en-CA', {timeZone: zone, year:'numeric', month:'2-digit', day:'2-digit'}).format(new Date(stamp(x)));
  const hour = (x, zone) => +new Intl.DateTimeFormat('en-GB', {timeZone:zone, hour:'2-digit', hourCycle:'h23'}).format(new Date(stamp(x)));
  const BUE = x => x === 'AEP' || x === 'EZE';
  const safeURL = x => typeof x === 'string' && /^https:\/\/[^\s]+$/.test(x);

  function assess(o, rules, now) {
    o = o && typeof o === 'object' ? o : {};
    const reasons = [], warn = [], legs = Array.isArray(o.odcinki) ? o.odcinki : [];
    const age = (now - stamp(o.sprawdzono)) / 36e5;
    if (!(age >= 0 && age < rules.waznosc_h)) reasons.push('Cena wymaga ponownego sprawdzenia (ważność 24 h).');
    if (o.dorosli !== 2 || o.potwierdzonaULinii !== true || !safeURL(o.url)) reasons.push('Brak potwierdzonej wyceny u linii dla 2 dorosłych.');
    const costs = Array.isArray(o.koszty) ? o.koszty : [];
    if (o.kosztyKompletne !== true || !costs.length || costs.some(c => !c || !finite(c.plnPara) || c.plnPara < 0 || c.status !== 'potwierdzone' || !safeURL(c.url))) reasons.push('Koszty niepełne lub szacowane: potrzebne bilety, bagaż i wszystkie dodatki.');
    const total = costs.length && costs.every(c => c && finite(c.plnPara) && c.plnPara >= 0) ? costs.reduce((s,c) => s+c.plnPara, 0) / 2 : null;
    if (!(total > 0)) reasons.push('Brak pełnej ceny za parę.');
    const valid = legs.length >= 3 && legs.every(l => l && /^[A-Z]{3}$/.test(l.z || '') && /^[A-Z]{3}$/.test(l.do || '') && hours(l.wylot, l.przylot) > 0 && l.bilet && l.linia && l.rejs);
    if (!valid) reasons.push('Brak kompletnych odcinków z godzinami, strefami i podziałem na bilety.');
    let stopHours = null, duration = null, separate = false;
    if (valid) {
      const first = legs[0], last = legs[legs.length-1], mdz = legs.findIndex(l => l.do === 'MDZ');
      const domestic = legs.findIndex((l,i) => i > mdz && l.z === 'MDZ' && BUE(l.do));
      const back = domestic >= 0 ? legs[domestic+1] : null;
      const outDay = date(first.wylot, 'Europe/Warsaw');
      if (first.z !== 'WAW' || last.do !== 'WAW') reasons.push('Plan B poza Warszawą: wymaga osobnej decyzji i wyceny dojazdu.');
      if (!(outDay === rules.wylot || (outDay === rules.wylotAlternatywny && hour(first.wylot,'Europe/Warsaw') >= 20))) reasons.push('Wylot poza uzgodnionymi datami lub przed 20:00 w czwartek.');
      if (domestic !== mdz + 1) reasons.push('Nieciągła trasa pomiędzy pobytem w Mendozie a Buenos Aires.');
      if (mdz < 0 || date(legs[mdz].przylot,'America/Argentina/Mendoza') !== rules.mendoza) reasons.push('Przylot do Mendozy musi być 6.11.');
      if (date(last.przylot,'Europe/Warsaw') > rules.powrot) reasons.push('Powrót do Warszawy po 14.11.');
      if (!back || !BUE(back.z) || date(legs[domestic].wylot,'America/Argentina/Mendoza') !== rules.buenosOd || date(legs[domestic].przylot,'America/Argentina/Buenos_Aires') !== rules.buenosOd || date(back.wylot,'America/Argentina/Buenos_Aires') !== rules.buenosDo) {
        reasons.push('Brak pobytu w Buenos Aires 12-13.11 w drodze powrotnej.');
      } else {
        stopHours = hours(legs[domestic].przylot, back.wylot);
        if (stopHours < rules.stop_min_h || hour(legs[domestic].przylot,'America/Argentina/Buenos_Aires') > rules.buenosPrzylotMax || hour(back.wylot,'America/Argentina/Buenos_Aires') < rules.buenosWylotMin) reasons.push('Postój za krótki na nocleg i zwiedzanie Buenos Aires.');
        if (o.stopoverWTaryfie !== true) reasons.push('Postój niepotwierdzony w finalnym planie i warunkach biletów.');
        if (o.planBUE !== true) reasons.push('Brak sprawdzonego planu hotelu, przechowania walizek i transferów w Buenos Aires.');
      }
      if (mdz >= 0 && back) {
        duration = [hours(first.wylot,legs[mdz].przylot), hours(back.wylot,last.przylot)];
        if (duration.some(h => h <= 0 || h > rules.max_podroz_h) || mdz > rules.max_przesiadki || legs.length-domestic-2 > rules.max_przesiadki) reasons.push('Za długa podróż lub ponad 2 przesiadki w stronę.');
      }
      if (legs.some(l => l.kabinowy !== true || ((rules.bagazRejestrowanyKg || 0) > 0 && (!finite(l.bagazKg) || l.bagazKg < rules.bagazRejestrowanyKg)))) reasons.push('Niepotwierdzony wymagany bagaż na każdym odcinku dla każdej osoby. Podręczny wystarczy; rejestrowany jest opcjonalny.');
      if (o.ochronaPotwierdzona !== true) reasons.push('Niepotwierdzony zakres ochrony przewoźnika dla wspólnych biletów.');
      for (let i=1; i<legs.length; i++) {
        if (i === mdz+1) continue; // pobyt w Mendozie
        const a=legs[i-1], b=legs[i], gap=hours(a.przylot,b.wylot), split=a.bilet!==b.bilet;
        separate ||= split;
        if (gap < 0) reasons.push('Odcinki nakładają się w czasie.');
        if (i===domestic+1 && BUE(a.do) && BUE(b.z)) continue; // transfer podczas pobytu, nie krótka przesiadka
        if (a.do!==b.z) reasons.push('Zmiana lotniska poza noclegiem w Buenos Aires.');
        if (split) {
          const longhaul=hours(b.wylot,b.przylot)>6;
          if (gap < (longhaul ? rules.osobnePrzedAtlantykiemH : rules.osobneH) || (longhaul && a.przylot.slice(0,10) === b.wylot.slice(0,10))) reasons.push('Osobne bilety bez wymaganego bufora lub nocy przed lotem dalekim.');
        } else if (gap < (BUE(a.do) ? rules.buePrzesiadkaH : rules.przesiadkaH) || gap > rules.max_przesiadka_h) reasons.push('Przesiadka poza przyjętym zakresem czasu.');
      }
      separate ||= new Set(legs.map(l => l.bilet)).size > 1;
      if (rules.jedenBilet && separate) reasons.push('Cała trasa z Warszawy, także MDZ-BUE, musi być na jednym chronionym bilecie.');
    }
    if (separate) warn.push('Osobne bilety: bufor i polisa nie oznaczają ochrony przez linię.');
    return {id:o.id, offer:o, cena:total, stopHours, duration, separate, reasons:[...new Set(reasons)], warn, ready:reasons.length===0};
  }

  // Only comfort limits may change. Dates, protection, baggage and stopover stay strict.
  function flexibility(rules, budget) {
    const f = rules.superOkazje;
    const keys = ['przesiadkaH', 'buePrzesiadkaH', 'max_przesiadka_h', 'max_podroz_h'];
    if (!f || f.enabled !== true || !finite(budget.super_okazja) || budget.super_okazja <= 0 ||
        !Number.isInteger(f.maxOdstepstwa) || f.maxOdstepstwa < 1 || keys.some(k => !finite(f[k]) || f[k] <= 0)) return null;
    const relaxed = {...rules};
    keys.forEach(k => { relaxed[k] = f[k]; });
    return relaxed;
  }
  function comfortDeviations(o, rules, result) {
    const minutes = h => { const m = Math.round(h * 60); return Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : ''); };
    const deviations = [], legs = o.odcinki;
    const mdz = legs.findIndex(l => l.do === 'MDZ');
    const domestic = legs.findIndex((l,i) => i > mdz && l.z === 'MDZ' && BUE(l.do));
    result.duration.forEach((h,i) => {
      if (h > rules.max_podroz_h) deviations.push((i ? 'Powrót' : 'Lot do Mendozy') + ': ' + minutes(h) + ' podróży (zwykle do ' + rules.max_podroz_h + ' h).');
    });
    for (let i=1; i<legs.length; i++) {
      if (i === mdz + 1 || i === domestic + 1) continue;
      const a = legs[i-1], b = legs[i], gap = hours(a.przylot,b.wylot);
      const minimum = BUE(a.do) ? rules.buePrzesiadkaH : rules.przesiadkaH;
      if (gap < minimum || gap > rules.max_przesiadka_h) deviations.push('Przesiadka w ' + a.do + ': ' + minutes(gap) + ' (zwykle ' + minimum + '-' + rules.max_przesiadka_h + ' h).');
    }
    return deviations;
  }

  function rank(offers, rules, budget, now=Date.now()) {
    const results = (Array.isArray(offers)?offers:[]).map(o => assess(o, rules, now));
    const protectedOffers = results.filter(r => r.ready && !r.separate);
    results.filter(r => r.ready && r.separate).forEach(r => {
      const refs = protectedOffers.filter(p => date(p.offer.odcinki[0].wylot,'Europe/Warsaw') === date(r.offer.odcinki[0].wylot,'Europe/Warsaw'));
      const ref = refs.length ? Math.min(...refs.map(p=>p.cena)) : null;
      r.oszczednosc = ref===null ? null : ref-r.cena;
      if (ref===null || r.oszczednosc < budget.min_oszczednosc) {
        r.reasons.push(ref===null ? 'Brak porównywalnej wyceny chronionej do oceny oszczędności.' : 'Osobne bilety oszczędzają mniej niż 800 zł/os. po dodatkach.');
        r.ready=false;
      }
    });
    const relaxedRules = flexibility(rules, budget);
    results.forEach(r => {
      r.compromise = false; r.deviations = []; r.savingVsStandard = null;
      if (!relaxedRules || r.ready || !(r.cena > 0 && r.cena <= budget.super_okazja)) return;
      const relaxed = assess(r.offer, relaxedRules, now);
      if (!relaxed.ready || relaxed.separate) return;
      const deviations = comfortDeviations(r.offer, rules, relaxed);
      if (!deviations.length || deviations.length > rules.superOkazje.maxOdstepstwa) return;
      const reference = protectedOffers.length ? Math.min(...protectedOffers.map(p => p.cena)) : null;
      // A more comfortable ticket at the same or a lower price dominates this candidate.
      if (reference !== null && reference <= r.cena) return;
      r.compromise = true;
      r.deviations = deviations;
      r.savingVsStandard = reference === null ? null : reference - r.cena;
    });
    const priority = r => r.ready ? 2 : r.compromise ? 1 : 0;
    return results.sort((a,b) => priority(b)-priority(a) || (a.cena??Infinity)-(b.cena??Infinity));
  }
  function reportState(monitor, rules, budget, now=Date.now()) {
    const report = monitor.raport || {}, compatible = report.profil === rules.profil;
    const age = (now - stamp(report.sprawdzono)) / 36e5;
    const current = compatible && age >= 0 && age < rules.waznosc_h &&
      date(report.sprawdzono, 'Europe/Warsaw') === report.data;
    const ranked = rank(monitor.oferty, rules, budget, now);
    const best = ranked.find(x => x.ready), compromise = ranked.find(x => x.compromise);
    return {current, best, compromise, headline: best ? (best.cena <= budget.prog ? 'Jest aktualna kompletna oferta w progu. Sprawdź cenę przed zakupem.' : 'Nie kupujemy. Pełny bilet przekracza limit lotów.') : compromise ? 'Jest super okazja z kompromisem. Sprawdź odstępstwa w pełnym planie.' : current ? 'Brak potwierdzonego biletu na całą trasę.' : 'Raport nieaktualny. Sprawdź aktualne oferty przed decyzją.',
      detail: (report.data ? 'Raport z ' + report.data + '. ' : 'Brak daty raportu. ') + (!compatible ? 'Raport dotyczy wcześniejszych wymagań podróży. ' : current ? '' : 'Dane historyczne - wymagają odświeżenia. ') + (report.stan || '') + (compromise ? ' Super okazja: ' + (compromise.cena * 2).toLocaleString('pl-PL') + ' zł za parę. ' + compromise.deviations.join(' ') : '')};
  }
  // Dashboard uses the same eligibility checks as purchase decisions. Historical
  // snapshots are assessed at observation time, never made current again.
  function dashboardData(monitor, rules, budget, research, now=Date.now()) {
    const available = !!monitor && Array.isArray(monitor.oferty);
    const ranked = rank(available ? monitor.oferty : [], rules, budget, now);
    const best = ranked.find(r => r.ready) || null;
    const tests = (Array.isArray(research?.wyniki) ? research.wyniki : []).filter(r => finite(r.cenaPara) && r.cenaPara > 0).sort((a,b) => a.cenaPara-b.cenaPara);
    const days = new Map();
    const archive = Array.isArray(monitor?.archiwumOfert) ? monitor.archiwumOfert : [];
    for (const o of [...archive, ...(available ? monitor.oferty : [])]) {
      const t = stamp(o?.sprawdzono);
      if (!Number.isFinite(t) || t > now || now-t > 30*864e5) continue;
      const r = assess(o, rules, t);
      if (!r.ready || r.separate) continue;
      const d = date(o.sprawdzono, 'Europe/Warsaw');
      const prev = days.get(d);
      if (!prev || r.cena*2 < prev.price) days.set(d, {day:d, price:r.cena*2});
    }
    const points = [...days.values()].sort((a,b) => a.day.localeCompare(b.day));
    const change = points.length > 1 ? points.at(-1).price-points[0].price : null;
    const target = budget.cel*2;
    const comparison = best ? {price:best.cena*2, kind:'current'} : tests.length ? {price:tests[0].cenaPara, kind:'test'} : null;
    const gap = comparison ? Math.max(0, comparison.price-target) : null;
    return {available, ranked, best, tests, points, change, target, comparison, gap,
      reduction: comparison ? gap/comparison.price*100 : null,
      goalReached: !!best && best.cena*2 <= target};
  }
  // Bilet główny WAW-BUE-WAW: składnik całej podróży, liczony razem z krajowymi. Nie zasila rankingu pełnej trasy.
  const BA='America/Argentina/Buenos_Aires';
  // Klasa opisuje wygodę, a nie cenę ani gotowość do zakupu.
  function comfort(rules, dep, hourOut, overnight, durations, gaps, returnHour) {
    const changes=[];
    if(dep===rules.wylotAlternatywny && hourOut<20) changes.push('start przed 20:00');
    if(returnHour!==undefined && returnHour<rules.buenosWylotMin) changes.push('powrót przed 18:00');
    if(durations.some(n=>n>rules.max_podroz_h)) changes.push('podróż ponad 30 h');
    for(const n of gaps) if(n<rules.przesiadkaH*60 || n>rules.max_przesiadka_h*60)
      changes.push('przesiadka '+Math.floor(n/60)+' h '+Math.round(n%60)+' min');
    if(overnight) changes.push('noc 5-6.11');
    return {tier:overnight || changes.length>1 ? 2 : changes.length,changes,overnight};
  }
  function connection(out, domestic, overnight, rules) {
    if(!domestic || out.do!==domestic.z) return {fits:false,buffer:null};
    const buffer=hours(out.przylot,domestic.wylot);
    const fits=buffer>=rules.buforH && (overnight || buffer<=rules.szukanie.maxPrzesiadkaMin/60);
    return {fits,buffer};
  }
  function flightCost(price, domestic, extra, overnight, room) {
    if(domestic===null || (overnight && room===null)) return null;
    return cents(price+domestic+(extra??0)+(overnight?room:0));
  }
  function assessBuenos(o, rules, now = Date.now()) {
    const reasons = [], directions = o?.kierunki;
    let category;
    const age = (now - stamp(o?.sprawdzono)) / 36e5;
    if (!(age >= 0 && age < rules.waznosc_h)) reasons.push('Cena wymaga ponownego sprawdzenia.');
    if (o?.profil !== rules.profil || o.dorosli !== 2 || o.potwierdzonaULinii !== true || !safeURL(o.url)) reasons.push('Brak potwierdzonej oferty dla pary.');
    const fxAge=(stamp(o?.sprawdzono)-Date.parse(o?.kursData+'T00:00:00Z'))/864e5;
    const currency=o?.waluta==='PLN' || /^[A-Z]{3}$/.test(o?.waluta || '') && finite(o?.kwotaPara) && o.kwotaPara>0 && finite(o?.kurs) && o.kurs>0 && fxAge>=0 && fxAge<=8 && safeURL(o?.kursZrodlo) && Math.abs(o.cenaPara-o.kwotaPara*o.kurs)<0.02;
    if (!finite(o?.cenaPara) || o.cenaPara <= 0 || !currency || o.pelnaCenaBiletu !== true) reasons.push('Brak końcowej ceny biletu lub udokumentowanego przeliczenia.');
    if (o?.jedenBilet !== true || o?.ochronaPotwierdzona !== true || o?.kabinowy !== true || !o?.bagaz) reasons.push('Niepotwierdzona ochrona lub bagaż.');
    const valid = Array.isArray(directions) && directions.length === 2 && directions.every(d => d && hours(d.wylot,d.przylot)>0 && Array.isArray(d.przesiadki) && d.przesiadki.every(p=>p && finite(p.h) && /^[A-Z]{3}$/.test(p.lotnisko || '')));
    if (!valid) reasons.push('Brak godzin i przesiadek w obu kierunkach.');
    else {
      const [out, back] = directions;
      if (out.z !== 'WAW' || !BUE(out.do) || !BUE(back.z) || back.do !== 'WAW') reasons.push('Inna trasa niż Warszawa-Buenos-Warszawa.');
      const dep = date(out.wylot,'Europe/Warsaw');
      const wide=rules.szukanie, start=hour(out.wylot,'Europe/Warsaw'), end=hour(back.wylot,BA);
      const overnight=dep===rules.wylotAlternatywny && date(out.przylot,BA)===wide.noclegOd;
      if (!(dep===rules.wylot || dep===rules.wylotAlternatywny && start>=wide.wylot4Od)) reasons.push('Niezgodny wylot z Warszawy.');
      if (!overnight && (date(out.przylot,BA)!==rules.przylot || hour(out.przylot,BA)>=12)) reasons.push('Przylot poza oknem 5-6.11.');
      if (date(back.wylot,BA)!==rules.buenosDo || end<wide.powrotOd || date(back.przylot,'Europe/Warsaw')>rules.powrot) reasons.push('Powrót narusza terminy pobytu.');
      const durations=directions.map(d=>hours(d.wylot,d.przylot)), gaps=directions.flatMap(d=>d.przesiadki.map(p=>Math.round(p.h*60)));
      if (durations.some(h=>h>wide.maxGodzin) || directions.some(d=>d.przesiadki.length>rules.max_przesiadki) ||
          gaps.some(n=>n<wide.minPrzesiadkaMin || n>wide.maxPrzesiadkaMin)) reasons.push('Przekroczony limit czasu lub przesiadek.');
      category=comfort(rules,dep,start,overnight,durations,gaps,end);
      if (directions.some(d=>d.zmianaLotniska !== false)) reasons.push('Niepotwierdzony brak zmiany lotniska.');
    }
    return {offer:o, ready:reasons.length===0, reasons,...category};
  }
  function buenosDashboard(monitor, rules, now = Date.now()) {
    const source=monitor?.buenos;
    const offers=Array.isArray(source?.oferty)?source.oferty:[];
    const ranked=offers.map(o=>assessBuenos(o,rules,now)).filter(x=>x.ready).sort((a,b)=>a.offer.cenaPara-b.offer.cenaPara);
    const best=ranked[0]?.offer || null;
    const history=[...(Array.isArray(source?.historia)?source.historia:[]),...offers].filter(o=>stamp(o?.sprawdzono)<=now && now-stamp(o.sprawdzono)<=30*864e5 && assessBuenos(o,rules,stamp(o.sprawdzono)).ready);
    const same=best && best.porownanieId ? history.filter(o=>o.porownanieId===best.porownanieId &&
      o.nazwa===best.nazwa && o.bagaz===best.bagaz && o.waluta===best.waluta &&
      o.kierunki.every((k,i)=>['z','do','wylot','przylot'].every(key=>k[key]===best.kierunki[i][key]) &&
        k.przesiadki.map(p=>p.lotnisko).join()===best.kierunki[i].przesiadki.map(p=>p.lotnisko).join()))
      .sort((a,b)=>stamp(a.sprawdzono)-stamp(b.sprawdzono)):[];
    const previous=same.filter(o=>stamp(o.sprawdzono)<stamp(best.sprawdzono)).at(-1);
    const day=o=>date(o.sprawdzono,'Europe/Warsaw');
    const yesterday=same.filter(o=>Date.parse(day(best))-Date.parse(day(o))===864e5).at(-1);
    const delta=o=>o ? cents(best.cenaPara-o.cenaPara) : null;
    const minimum=same.length ? Math.min(...same.map(o=>o.cenaPara)) : null;
    const k=source?.krajowe, age=(now-stamp(source?.krajoweSprawdzono))/36e5;
    const zone='America/Argentina/Buenos_Aires';
    const priced=finite(source?.krajowePara) && source.krajowePara>0;
    const fresh=priced && age>=0 && age<rules.waznosc_h;
    const valid=fresh && k?.dorosli===2 && k.kabinowy===true && k.potwierdzone===true && safeURL(k.url) &&
      BUE(k.z) && BUE(k.do) && hours(k.wylot,k.mendoza)>0 && hours(k.powrot,k.przylot)>0 &&
      date(k.wylot,zone)===rules.przylot && date(k.mendoza,zone)===rules.przylot &&
      date(k.powrot,zone)===rules.buenosOd && date(k.przylot,zone)===rules.buenosOd &&
      hour(k.przylot,zone)<=rules.buenosPrzylotMax;
    const domestic=valid ? source.krajowePara : null;
    const hotel=source?.noclegDodatkowy;
    const room=hotel?.od===rules.szukanie.noclegOd && hotel.do===rules.przylot && hotel.dorosli===2 &&
      hotel.waluta==='PLN' && finite(hotel.cenaPara) && hotel.cenaPara>0 && safeURL(hotel.url) ? hotel.cenaPara : null;
    const roomConfirmed=room!==null && hotel.potwierdzony===true && now>=stamp(hotel.sprawdzono) &&
      now-stamp(hotel.sprawdzono)<rules.waznosc_h*36e5;
    const extra=valid && finite(k.dodatkiPara) && k.dodatkiPara>=0 ? k.dodatkiPara : null;
    const matches=valid ? ranked.flatMap(row=>{
      const {offer,overnight}=row,[out,back]=offer.kierunki;
      const {fits,buffer}=connection(out,k,overnight,rules);
      const stop=hours(k.przylot,back.wylot);
      if(!fits || !(stop>=rules.stop_min_h)) return [];
      const total=flightCost(offer.cenaPara,domestic,extra,overnight,room);
      const changes=[...row.changes];
      if(!overnight && buffer>rules.max_przesiadka_h) changes.push('ponad 8 h do lotu krajowego');
      const tier=overnight?2:Math.min(changes.length,2);
      return [{...row,changes,tier,total,buffer,stop}];
    }).sort((a,b)=>(a.total??Infinity)-(b.total??Infinity)) : [];
    const selected=matches[0], match=selected?.offer??null, total=selected?.total??null;
    const hotelCost=selected?.overnight?room:0;
    const pending=extra===null || (!!selected?.overnight && !roomConfirmed);
    const goalReached=total!==null && total<=rules.celPara && !pending && k.awaryjny===true && k.planBUE===true;
    return {available:Array.isArray(source?.oferty),best,ranked,target:rules.celPara,domestic,total,extra,match,
      matches,room,hotelCost,pending,roomConfirmed,
      signal:!!best && best.cenaPara<=rules.sygnalPara,
      buffer:match?hours(match.kierunki[0].przylot,k.wylot):null,stop:match?hours(k.przylot,match.kierunki[1].wylot):null,
      historical:priced && !fresh ? source.krajowePara : null,
      gap:total!==null?Math.max(0,cents(total-rules.celPara)):null,change:delta(previous),
      series:same.map(o=>({day:day(o),price:o.cenaPara})),
      yesterday:delta(yesterday),minimum,days:new Set(same.map(day)).size,previous,goalReached};
  }
  // Dodatkowy dojazd dotyczy tylko tej samej wyceny krajowych. Nie zmienia rankingu ani ochrony przesiadki.
  function withTransfer(source, data, item, rules) {
    const d=source?.dojazdy, k=source?.krajowe;
    if(!d || !k || data.domestic===null || data.extra>0 || d.krajoweSprawdzono!==source.krajoweSprawdzono ||
       k.z!=='EZE' || k.waluta!=='USD' || !finite(k.kurs) || k.kurs<=0 || !finite(d.arsZaUsd) || d.arsZaUsd<=0) return null;
    const ride=item.overnight?d.hotel:d.zmiana, amounts=ride?.arsPara;
    if(!safeURL(ride?.url) || !Array.isArray(amounts) || amounts.length!==2 ||
       !amounts.every(n=>finite(n) && n>0) || amounts[0]>amounts[1]) return null;
    let base=item.total, buffer=item.buffer;
    if(item.overnight) {
      if(base===null || !ride.nazwa || ride.nazwa!==source.noclegDodatkowy?.nazwa) return null;
    } else {
      buffer=hours(item.arrival,ride.wylot);
      if(item.fits || ride.z!=='AEP' || !ride.rejs || ride.taSamaCenaIPowrot!==true ||
         !(buffer>=rules.buforH && hours(ride.wylot,ride.mendoza)>0) ||
         date(ride.wylot,BA)!==rules.przylot || date(ride.mendoza,BA)!==rules.przylot) return null;
      base=flightCost(item.price,data.domestic,null,false,null);
    }
    const costs=amounts.map(n=>n*k.kurs/d.arsZaUsd);
    return {ride,buffer,costs:costs.map(Math.round),range:costs.map(n=>Math.round(base+n))};
  }
  function compareBuenos(monitor, scan, rules, data, now=Date.now()) {
    const groups=['Idealne','Akceptowalne','Wymagające kompromisu'].map(title=>({title,items:[]}));
    const summaries=[], k=data.domestic===null?null:monitor.buenos.krajowe;
    for(const m of data.matches) {
      const o=m.offer, out=o.kierunki[0];
      groups[m.tier].items.push({...m,confirmed:true,price:o.cenaPara,name:o.nazwa,
        dep:out.wylot,arrival:out.przylot,stamp:o.sprawdzono, via:out.przesiadki.map(p=>[p.lotnisko,p.h])});
    }
    for(const day of [rules.wylotAlternatywny,rules.wylot]) {
      const q=scan?.sondy?.['buenos-'+day], age=(now-Date.parse(q?.sprawdzono))/36e5;
      if(!(age>=0 && age<rules.waznosc_h) || q.dorosli!==2 || q.waluta!=='PLN') continue;
      const rows=[];
      for(const v of Array.isArray(q.warianty)?q.warianty:[]) {
        const legs=v?.odcinki;
        if(!Array.isArray(legs) || !legs.length || legs.some(l=>!l || typeof l.wylotLokalny!=='string' || typeof l.przylotLokalny!=='string'))continue;
        const a=legs[0], z=legs.at(-1);
        if(a?.z!=='WAW' || z?.do!=='EZE' || !finite(v.cenaPara) || v.cenaPara<=0 ||
           !Array.isArray(v.przesiadkiMin) || !finite(v.minuty) || a.wylotLokalny?.slice(0,10)!==day) continue;
        const overnight=z.przylotLokalny.slice(0,10)===rules.szukanie.noclegOd;
        // EZE i WAW mają w dniach podróży odpowiednio UTC-3 i UTC+1.
        const arrival=z.przylotLokalny.replace(' ','T')+'-03:00';
        const {fits,buffer}=connection({do:z.do,przylot:arrival},k,overnight,rules);
        const info=comfort(rules,day,Number(a.wylotLokalny.slice(11,13)),overnight,[v.minuty/60],v.przesiadkiMin,undefined);
        const total=fits?flightCost(v.cenaPara,data.domestic,data.extra,overnight,data.room):null;
        const item={...info,price:v.cenaPara,total,buffer,fits,arrival,dep:a.wylotLokalny,stamp:q.sprawdzono,
          via:legs.slice(0,-1).map((l,i)=>[l.do,v.przesiadkiMin[i]/60]),
          name:[...new Set(legs.map(l=>l.linia))].join(' / ')};
        item.transfer=withTransfer(monitor?.buenos,data,item,rules);
        rows.push(item);
        // Bez godzin powrotu nie można potwierdzić idealnego planu ani stopoveru.
        const duplicate=data.matches.some(m=>{
          const out=m.offer.kierunki[0];
          return out.wylot.slice(0,16)===item.dep.replace(' ','T').slice(0,16) && out.przylot.slice(0,16)===arrival.slice(0,16)
            && out.przesiadki.map(p=>p.lotnisko).join()===legs.slice(0,-1).map(l=>l.do).join()
            && Math.abs(m.offer.cenaPara-v.cenaPara)<1;
        });
        if(fits && !duplicate) groups[Math.max(1,info.tier)].items.push(item);
      }
      summaries.push({day,stamp:q.sprawdzono,status:q.status,count:q.zgodneWyloty,first:rows.sort((a,b)=>a.price-b.price)[0]});
    }
    for(const g of groups) g.items.sort((a,b)=>Number(!!b.confirmed)-Number(!!a.confirmed) ||
      (a.total??Infinity)-(b.total??Infinity) || a.price-b.price);
    return {groups,summaries};
  }
  const cents=n=>Math.round(n*100)/100;
  function projection(monitor, settings, budget, now=Date.now()) {
    const report=reportState(monitor||{},settings.reguly,budget,now);
    const split=buenosDashboard(monitor,settings.buenos,now);
    const options=[];
    if (report.best) options.push({name:'Jeden bilet',price:cents(report.best.cena*2),verified:true});
    if (report.compromise) options.push({name:'Bilet z kompromisem',price:cents(report.compromise.cena*2),verified:false});
    if (split.total!==null) options.push({name:'Buenos + krajowe',price:split.total,verified:split.goalReached,minimum:split.pending});
    const openJaw=Array.isArray(monitor?.openJaw)?monitor.openJaw:[];
    for (const o of openJaw) {
      // Oddzielny bilet tylko na MDZ-BUE. Nie trafia do rankingu chronionych ofert.
      if (o?.awaryjny!==true || !Array.isArray(o.koszty) || o.koszty.length<2 ||
          !o.koszty.every(c=>c && now>=stamp(c.sprawdzono) && now-stamp(c.sprawdzono)<settings.reguly.waznosc_h*36e5)) continue;
      const result=assess(o,{...settings.reguly,jedenBilet:false},now);
      if (!result.ready || !result.separate) continue;
      const ticket=o.odcinki[0].bilet;
      if (!o.odcinki.every(l=>l.z==='MDZ' && BUE(l.do) ? l.bilet!==ticket : l.bilet===ticket)) continue;
      options.push({name:'Osobno Mendoza - Buenos',price:cents(result.cena*2),verified:true,offer:o});
    }
    const limit=budget.okazja*2;
    const current=options.sort((a,b)=>Number(b.verified && b.price<=limit)-Number(a.verified && a.price<=limit)||a.price-b.price)[0];
    const headline=current ? current.price>limit ? 'Ponad limit. Nie kupujemy.' :
      current.verified ? 'W limicie. Potwierdź dostępność przed decyzją.' : 'Cena w limicie. Sprawdź warunki i dopłaty.' :
      split.best?.cenaPara>limit ? 'Już samo Buenos przekracza limit.' :
      split.signal ? 'Tanie Buenos. Sprawdź krajowe i dopłaty.' : 'Brak aktualnej wyceny kompletu.';
    return {current,headline,limit,split,report,options};
  }
  function weekly(report) {
    const week=report?.tydzien;
    if (!week || typeof week.tekst!=='string' || !week.tekst.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(week.do)) return '';
    const age=(Date.parse(report.data)-Date.parse(week.do))/864e5;
    return age>=0 && age<7 ? 'Tydzień zakończony '+week.do+' (archiwum)\n'+week.tekst : '';
  }
  const api = {assess, rank, reportState, dashboardData, assessBuenos, buenosDashboard, compareBuenos, projection, weekly};
  if (typeof module !== 'undefined' && module.exports) module.exports=api;
  else root.UcoFlights=api;
})(typeof window !== 'undefined' ? window : globalThis);
