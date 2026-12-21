'use strict';
// Ceny hoteli z wyszukiwania trivago 21.12.2026 za cały pobyt w pokoju dla pary.
// Przejazdy, posiłki i dodatkowe wydatki to szacunki, kwoty lokalne w USD.
const California = (() => {
  const budgetTarget=22500;
  const rates={
    yo:[['Agoda',1690,'bez śniadania'],['Trip.com',1732,'bez śniadania']],
    so:[['Super.com',1862,'ze śniadaniem'],['Booking.com',2070,'bez śniadania']],
    ca:[['Super.com',2906,'ze śniadaniem'],['trivago DEALS',3159,'ze śniadaniem'],['Booking.com',3480,'ze śniadaniem']],
    air:[['Trip.com',806,'ze śniadaniem']]
  };
  const hotel = {
    sf: ['San Francisco','Nocleg prywatny','Dwie noce bez opłat. Mapy wskazują tylko miasto. Samochód odbierzecie w niedzielę rano.',null,'San Francisco, CA'],
    last: ['San Francisco','Nocleg prywatny','Ostatnia noc bez opłat. Uzgodnijcie zwrot auta w piątek i transfer na lotnisko w sobotę.',null,'San Francisco, CA'],
    yo: ['El Portal','Yosemite View Lodge','Parking i aneks kuchenny. Potwierdźcie widok na rzekę i warunki zwrotu. Przy rezerwacji bezpośredniej nawet wczesne anulowanie kosztuje 15 USD. Pośrednicy mają własne zasady.','https://yosemiteresorts.com/yosemite-view-lodge/','Yosemite View Lodge, El Portal, CA','https://www.trivago.pl/pl/lm/aparthotel-yosemite-view-lodge-el-portal'],
    so: ['Sonoma','Inn at Sonoma','Blisko Sonoma Plaza, na miejscu parking. Przy taryfie ze śniadaniem zostawiamy większy zapas na posiłki.','https://www.innatsonoma.com/experience','Inn at Sonoma, CA','https://www.trivago.pl/pl/lm/hotel-inn-at-sonoma-a-four-sisters-inn'],
    ca: ['Carmel-by-the-Sea','Coachman’s Inn','Do restauracji i na plażę dojdziecie pieszo. Parking do wyczerpania miejsc. Zapytajcie o cichy pokój z kominkiem, ewentualną dopłatę i wczesne śniadanie 10.11.','https://www.coachmansinn.com/experience/','Coachmans Inn, Carmel-by-the-Sea, CA','https://www.trivago.pl/pl/lm/pensjonat-coachman-s-inn-a-four-sisters-inn-carmel-by-the-sea'],
    air: ['Millbrae','The Millwood','Hotel przy SFO z parkingiem. Przed zmianą potwierdźcie możliwość oddania samochodu w Millbrae.','https://www.themillwoodsfo.com/overview','The Millwood, Millbrae, CA']
  };
  const nps='https://www.nps.gov/yose/planyourvisit/';
  const road='https://roads.dot.ca.gov/?roadnumber=1';
  const ferry='Ferry Building, San Francisco', pier='Exploratorium, Pier 15, San Francisco';
  const presidio='Presidio Tunnel Tops, San Francisco', northBeach='Washington Square, San Francisco';
  const shore=['09:00','Śniadanie na targu przy Ferry Building. Przy Pier 15 poszukajcie dwóch plenerowych instalacji pokazujących ruch wiatru lub wody.'];
  const mornings={
    pair:{title:'Od targu do automatów na Pier 45',path:[ferry,pier,'Musée Mécanique, San Francisco',northBeach],
      legs:[['Dojazd do Presidio',[northBeach,presidio],'transit']],
      steps:[shore,['11:00','Pomińcie Pier 39. Na Pier 45 w Musée Mécanique wybierzcie dla siebie nawzajem po jednym automacie. Wstęp wolny, do maszyn przydadzą się drobne.'],['12:00','Lunch i odpoczynek w North Beach przy Washington Square. Zostawcie czas na dojazd do Presidio.']]},
    meet:{title:'Pier 15 i czas na spotkanie',path:[ferry,pier],legs:[],
      steps:[shore,['11:30','Jeśli dostaniecie zaproszenie, zostawcie czas do 14:00 na jedno spotkanie i lunch. Zapytajcie, jak powstaje wybrana praca i co zmienił przypadek. Zdjęcia tylko za zgodą. Dostosujcie godzinę dojazdu do Presidio.']]},
    indoor:{title:'Galerie w San Francisco',path:[ferry,'SFMOMA, San Francisco'],
      legs:[['Z muzeum do Presidio',['SFMOMA, San Francisco',presidio],'transit']],
      steps:[['09:00','Śniadanie przy Ferry Building. Po otwarciu wybierzcie bezpłatne sale SFMOMA. Alternatywą są galerie Minnesota Street Project w Dogpatch. Sprawdźcie wystawy i godziny.'],['12:30','Lunch blisko wybranej galerii. Jeśli nadal pada, pomińcie Presidio i odpocznijcie przed wieczorem.']]}
  };
  function saturday(choice){
    const morning=mornings[choice];
    return {d:6,title:morning.title,base:'sf',km:0,time:'Pieszo i komunikacją',food:180,walk:true,
      path:morning.path,mapLabel:'Poranny spacer',
      legs:[...morning.legs,['Spacer nad zatoką',[presidio,'Crissy Field East Beach, San Francisco','The Interval at Long Now, Fort Mason'],'walking']],
      steps:[...morning.steps,['14:30','Przy dobrej widoczności zobaczcie Golden Gate z Presidio Tunnel Tops. Przez Crissy Field idźcie na wschód w stronę Mariny. Do Fort Mason można podjechać. Wave Organ tylko przy wysokiej wodzie, w zamian za dłuższy spacer.'],
        ['17:30','The Interval w Fort Mason. Zobaczcie mechaniczny model Układu Słonecznego i rysunki kredą. Sprawdźcie, czy lokal nie jest zamknięty na wydarzenie. Po dniu nad zatoką wystarczy też kolacja w okolicy noclegu.']],
      tip:'Pierwszy z trzech kadrów na rocznicę. Każde z Was robi jedno zdjęcie miasta. W nocy z 6 na 7 listopada cofnijcie zegarki o godzinę. Potwierdźcie odbiór auta według czasu lokalnego.',
      refs:[['Targ sobotni','https://foodwise.org/markets/ferry-plaza-farmers-market/visitor-info/'],['Pier 15','https://www.exploratorium.edu/publicspaces/projects/piers-15-17'],['Musée Mécanique','https://museemecanique.com/visit'],['SFMOMA bez biletu','https://www.sfmoma.org/visit/free-to-see/'],['Minnesota Street Project','https://minnesotastreetproject.com/node/1'],['Muni','https://www.sfmta.com/fares/day-pass'],['Crissy Field','https://presidio.gov/explore/attractions/golden-gate-promenade-bay-trail'],['Wave Organ','https://www.exploratorium.edu/visit/wave-organ'],['The Interval','https://longnow.org/interval/'],['Zmiana czasu','https://www.timeanddate.com/time/change/usa/san-francisco?year=2027']]};
  }
  const route=[
    {d:5, title:'Pierwszy wieczór w San Francisco',base:'sf',km:0,time:'Transfer 40-75 min',food:60,
      path:['San Francisco International Airport',hotel.sf[4]],
      steps:[['10:15','Przykładowy lot SAS z Warszawy. W Kopenhadze 2 godz. 20 min na przesiadkę. Bilety pozostają do kupienia.'],['17:10','Przylot na SFO. Po kontroli granicznej przejazd do miasta. Czas zależy od adresu i ruchu.'],['20:00','Lekka kolacja blisko domu. Jeśli będzie okazja, zapytajcie o jedną ciekawą wystawę lub galerię na sobotę. Po długim locie nie planujcie już dojazdów.']],
      tip:'Wylot 4.11 po 16:00 rozważcie przy wcześniejszym przylocie lub realnej oszczędności po doliczeniu noclegu i posiłków. Plan SAS na 5.11 zakłada dla każdego kabinówkę do 8 kg i małą torbę. Potwierdźcie taryfę przed zakupem.'},
    saturday('pair'),
    {d:7,title:'Wzdłuż rzeki Merced do El Portal',base:'yo',km:325,time:'4 godz. 30 min - 5 godz.',food:160,
      path:[hotel.sf[4],'Merced, California','Mariposa, California',hotel.yo[4]],
      steps:[['08:00','Umówcie odbiór auta w San Francisco. Sprawdźcie opony, wyposażenie zimowe i stan dróg. Wyjazd około 08:30.'],['11:45','W Merced kupcie prowiant na śniadania i piknik. Przez Mariposę po lunchu jedźcie drogą CA-140 wzdłuż rzeki.'],['15:00','Po 6-7 godzinach z przerwami sprawdźcie dostępność pokoju i warunki na rano. Wieczór nad Merced.']],
      tip:'Jedźcie przez CA-140, bez Tioga Pass. W strefie kontroli miejcie odpowiednie łańcuchy lub linki także przy napędzie 4×4. Jeśli dojazd do El Portal jest ryzykowny, wybierzcie Sonomę na obie noce przed terminem anulacji.',
      refs:[['Łańcuchy','https://www.nps.gov/yose/planyourvisit/tirechains.htm?fullweb=1'],['Zasady wjazdu',nps+'reservations.htm'],['Anulacja w hotelu','https://yosemiteresorts.com/cancellation-policy/'],['Warunki zimowe',nps+'winterfaq.htm'],['Dojazd do Yosemite',nps+'driving.htm'],['Stan CA-140','https://roads.dot.ca.gov/?roadnumber=140']]},
    {d:8,title:'Yosemite Valley bez pośpiechu',base:'yo',km:70,time:'1 godz. 30 min - 2 godz.',food:140,
      path:[hotel.yo[4],'Tunnel View, Yosemite','Yosemite Village Parking, CA','Valley View, Yosemite',hotel.yo[4]],
      steps:[['07:30','Przez Arch Rock do doliny. Jeśli jezdnia jest sucha i otwarta, zacznijcie od Tunnel View. Przy lodzie omińcie ten podjazd.'],['09:30','Zostawcie samochód przy Yosemite Village. Przejdźcie Cook’s Meadow Loop (1,6 km).'],['10:30','Po otwarciu zajrzyjcie do The Ansel Adams Gallery. Zróbcie po jednym zdjęciu tego samego widoku na góry. Dwa różne ujęcia do rocznicowej kolekcji.'],['12:30','Piknik, widok na El Capitan i postój przy Valley View w drodze na zachód. Około 15:00 ruszcie do hotelu, zanim zapadnie zmrok.']],
      tip:'Jeśli do El Portal dojedziecie bezpiecznie, do doliny możecie wybrać YARTS 140 spod hotelu. Wtedy pomińcie punkty samochodowe. Sprawdźcie zimowy rozkład 2027 i ostatni powrót. Wstęp do parku jest osobno. Budżet zakłada auto, ewentualny koszt biletów autobusowych wpiszcie w dopłatach.',
      refs:[['Galeria Adamsa','https://www.anseladams.com/pages/yosemite-about-the-gallery'],['YARTS 140','https://www.yarts.com/bus_routes/highway-140/'],['Bilety YARTS','https://www.yarts.com/tickets-and-fares/'],['Komunikaty NPS',nps+'conditions.htm'],['Cook’s Meadow',nps+'cooksmeadowtrail.htm'],['Opłaty',nps+'fees.htm']]},
    {d:9,title:'Z gór prosto nad Pacyfik',base:'ca',km:315,time:'4 godz. 30 min - 5 godz.',food:140,
      path:[hotel.yo[4],'Merced, CA','Los Banos, CA','Gilroy, CA',hotel.ca[4]],
      steps:[['08:00','Wyjazd CA-140 przez Mariposę i Merced. Dalej przez Los Banos i przełęcz Pacheco drogą CA-152.'],['11:30','Przerwa na lunch po drodze. Wybierzcie miejsce, gdzie auto pozostanie w zasięgu wzroku.'],['15:00','Coachman’s Inn przyjmuje od 16:00. Uzgodnijcie przechowanie bagażu przed zameldowaniem. Dopiero po oddaniu walizek idźcie Ocean Avenue na plażę.']],
      tip:'Nie czekajcie na wtorkowy spacer fotograficzny w Yosemite o 09:00. Przy opóźnieniu zostawcie plażę na jutro.',refs:[['Zameldowanie','https://www.coachmansinn.com/policies/'],['Spacery fotograficzne','https://www.anseladams.com/pages/photography-education']]},
    {d:10,title:'20. rocznica w Carmel',base:'ca',km:20,time:'30-45 min, potem pieszo',food:60,
      path:[hotel.ca[4],'Point Lobos State Natural Reserve',hotel.ca[4]],
      legs:[['Popołudnie pieszo',[hotel.ca[4],'Albatross Ridge Tasting Room, Dolores Street, Carmel-by-the-Sea','Carmel Beach, CA','Casanova, Carmel-by-the-Sea',hotel.ca[4]],'walking']],
      steps:[['08:00','Po uzgodnionym wczesnym śniadaniu ruszcie do Point Lobos. Cypress Grove i krótki odcinek South Shore Trail przy Weston Beach. Poszukajcie w skałach kształtów ze zdjęć Edwarda Westona. Przy pełnym parkingu zostańcie w Carmel.'],
        ['11:45','Zostawcie samochód pod hotelem do rana. Lunch w centrum. Przy deszczu o 12:30 zajrzyjcie do Center for Photographic Art w Sunset Center. Weston Gallery wymaga umówienia wizyty.'],
        ['14:30','Godzina na degustację w Albatross Ridge przy Dolores Street w Carmel. Potwierdźcie cenę. Sala w Monterey jest obecnie zamknięta w środy.'],
        ['16:10','Krótki spacer w stronę Carmel Beach. Bądźcie na plaży o 16:35. Zachód słońca około 17:05, potem fragment Scenic Road.'],
        ['18:30','Kolacja w Casanovie. Zapytajcie o Van Gogh’s Table dla dwojga, minimalny rachunek, dopłatę i anulację. Lokal nie przewiduje osobnego menu dla tego stołu. W razie potrzeby wybierzcie cichy stolik na sali lub La Bicyclette.']],
      tip:'Trzy kadry na 20 lat. Dodajcie po jednym zdjęciu oceanu. Z sześciu zdjęć miasta, gór lub winnic i wybrzeża wybierzcie na plaży trzy do wspólnego wydruku. Przy deszczu zróbcie to przy kolacji.',
      refs:[['Point Lobos','https://parks.ca.gov/?page_id=571'],['South Shore Trail','https://www.pointlobos.org/trails/south-shore-trail/'],['Center for Photographic Art','https://www.photography.org/contact'],['Weston Gallery','https://www.westongallery.com/pages/contact'],['Albatross Ridge','https://www.albatrossridge.com/tasting-rooms/'],['Casanova','https://www.casanovacarmel.com/'],['Van Gogh’s Table','https://www.casanovacarmel.com/van-gogh'],['La Bicyclette','https://www.labicycletterestaurant.com/visit/']]},
    {d:11,title:'Klify Big Sur i sekwoje',base:'ca',km:100,time:'2-3 godz.',food:150,
      path:[hotel.ca[4],'Garrapata State Park','Bixby Creek Bridge','Pfeiffer Big Sur State Park',hotel.ca[4]],
      steps:[['08:00','Sprawdźcie CA-1. Jeżeli jest otwarta, jedźcie na południe. Zacznijcie od wybrzeża Garrapata. Przy moście Bixby korzystajcie tylko z legalnych miejsc postojowych.'],['11:00','Pfeiffer Big Sur State Park. Spacer wzdłuż rzeki szlakiem River Path do Redwood Deck, następnie piknik pod sekwojami.'],['14:00','Wracajcie tą samą drogą do Carmel. Zostawcie czas na punkty widokowe i powrót przed zmrokiem.']],
      tip:'Veterans Day może oznaczać większy ruch. Zostańcie w północnej części Big Sur. Przy zamknięciu CA-1 wybierzcie Asilomar i Pacific Grove, a przy ulewie akwarium w Monterey.',
      refs:[['Stan Highway 1',road],['Garrapata','https://www.parks.ca.gov/?page_id=579'],['Szlaki w Big Sur','https://www.parks.ca.gov/?page_id=29833']]},
    {d:12,title:'Przez Pescadero do Millbrae',base:'air',km:185,time:'3 godz. 30 min - 4 godz.',food:150,
      path:[hotel.ca[4],'Natural Bridges State Beach','Pigeon Point Light Station State Historic Park','Duarte’s Tavern, Pescadero, CA',hotel.air[4]],
      steps:[['08:00','Sprawdźcie CA-1. Przy utrudnieniach rozważcie powrót przez US-101 bez postojów na wybrzeżu.'],
        ['09:30','Natural Bridges w Santa Cruz. Dajcie sobie 30-45 minut na obserwację monarchów. Poniżej ok. 16°C motyle często pozostają w skupiskach na drzewach.'],
        ['11:30','Pigeon Point. W budynku sygnału mgłowego szukajcie soczewki Fresnela z 1008 pryzmatów. Sprawdźcie dostęp do wystawy w czasie remontu wieży. W razie zamknięcia wystarczy spacer.'],
        ['12:15','Duarte’s Tavern w Pescadero i zupa z karczochów. Przy długiej kolejce jedźcie dalej. Wyjazd około 13:15 z zapasem na piątkowy ruch.'],
        ['15:30','Przez CA-92 do hotelu w Millbrae. Tankowanie, pakowanie i uzgodnienie miejsca oddania samochodu oraz rozliczenia opłat drogowych.']],
      tip:'Bagaże schowajcie przed wyjazdem. Dokumenty i elektronikę zabierajcie ze sobą. Jeśli nie możecie dopilnować walizek, ograniczcie postoje.',
      refs:[['Natural Bridges','https://parks.ca.gov/?page_id=541'],['Pigeon Point','https://parks.ca.gov/?page_id=533'],['Duarte’s Tavern','https://www.duartestavern.com/'],['Stan Highway 1',road]]},
    {d:13,title:'Pożegnanie i lot do Polski',base:null,km:15,time:'20-40 min',food:90,
      path:[hotel.air[4],'Bayfront Park Millbrae','San Francisco International Airport'],
      steps:[['09:00','Śniadanie, krótki spacer w Bayfront Park i powrót do hotelu. Wymeldowanie zgodnie z regulaminem.'],['12:00','Lunch i uzgodniony zwrot auta w Millbrae około 13:00. Na lotnisko taksówką. Przy zwrocie w mieście wyjedźcie wcześniej.'],['14:30','Bądźcie w terminalu na lot SAS o 18:05. Powrót przez Kopenhagę, 4 godz. 10 min na przesiadkę. Noc w samolocie.']],
      tip:'Zostawcie minimum 3 godziny na SFO. Po zmianie lotu przeliczcie transfer. Jeśli dotrzecie przed 14:00 i macie zapas czasu, zajrzyjcie do bezpłatnego Aviation Museum and Library w hali międzynarodowej przed kontrolą bezpieczeństwa. Przy kolejce do odprawy pomińcie muzeum.',
      refs:[['Wskazówki SFO','https://www.flysfo.com/passengers/travel-tips'],['Muzeum lotnictwa','https://www.sfomuseum.org/aviation-museum-library/hours-directions']]},
    {d:14,title:'Przylot do Warszawy',base:null,km:0,time:'Bez samochodu',food:0,
      steps:[['13:35','Planowe lądowanie SAS w Kopenhadze. Kontrola paszportowa i przejście do bramki na lot do Polski.'],['17:45','Wylot do Warszawy. Planowy przylot na Lotnisko Chopina o 19:05 czasu polskiego.']],
      tip:'Godziny oparto na sprawdzonym wariancie SAS z 5.11. Po zakupie biletów potwierdźcie rozkład.'}
  ];
  const sonoma=[
    {d:7,title:'Przez Golden Gate do di Rosa i Sonomy',base:'so',km:120,time:'2-3 godz.',food:160,
      path:[hotel.sf[4],'Golden Gate Bridge','di Rosa Center for Contemporary Art, Napa, CA',hotel.so[4]],
      steps:[['08:00','Odbiór samochodu. O 08:30 wyjazd na północ przez Golden Gate.'],['11:00','di Rosa pod Napą. Zarezerwujcie niedzielne zwiedzanie galerii i ogrodów z rzeźbami. Na bilety dla pary przewidziano 50 USD.'],['13:30','Lunch przy Sonoma Plaza, zameldowanie w hotelu i wieczór w centrum.']],
      tip:'Dwie noce w Sonomie. Objazd przez di Rosa wydłuża trasę szacunkowo o 25 km. Termin rocznicy bez zmian.',
      refs:[['di Rosa','https://www.dirosaart.org/visit/'],['Sonoma Plaza','https://www.sonomavalley.com/things-to-do/attractions/sonoma-plaza/']]},
    {d:8,title:'Wino i zabytki Sonoma Plaza',base:'so',km:0,time:'Pieszo',walk:true,food:140,
      path:[hotel.so[4],'Sonoma State Historic Park','Sonoma Plaza','Three Sticks Wines Sonoma'],
      steps:[['10:00','Sonoma State Historic Park i dawna misja przy placu. Sprawdźcie, które budynki są dostępne.'],['12:00','Lunch przy Sonoma Plaza i czas na galerie.'],['14:30','Degustacja Taste of Three Sticks w zabytkowym Adobe, po wcześniejszej rezerwacji. Potem już tylko pieszo do hotelu i na kolację.']],
      tip:'Samochód zostaje na parkingu. Na rocznicę zróbcie po jednym zdjęciu w krainie winnic. Do budżetu wliczam 85 USD od osoby za degustację i 20 USD rezerwy na zwiedzanie.',
      refs:[['Park historyczny','https://www.parks.ca.gov/?page_id=479'],['Three Sticks','https://threestickswines.com/experience/taste-of-three-sticks/']]},
    {...route[4],title:'Z Sonomy nad Pacyfik',tip:'Przy opóźnieniu przełóżcie spacer na jutro.',refs:[['Zameldowanie','https://www.coachmansinn.com/policies/']],km:270,time:'3 godz. 45 min - 5 godz.',path:[hotel.so[4],'Oakland, CA','San Jose, CA',hotel.ca[4]],
      steps:[['08:30','Wyjazd z Sonomy w stronę Oakland. Dalej przez San Jose i US-101 w kierunku Carmel.'],['12:00','Lunch po drodze, zależnie od ruchu w Bay Area.'],route[4].steps[2]]}
  ];
  const aquarium={d:11,title:'Akwarium i zatoka Monterey',base:'ca',km:25,time:'40-60 min',food:150,
    path:[hotel.ca[4],'Monterey Bay Aquarium','Lovers Point Park',hotel.ca[4]],
    steps:[['09:00','Po śniadaniu pojedźcie na Cannery Row. Wejście do Monterey Bay Aquarium zaplanujcie według godzin na kupionym bilecie.'],['10:00','Około 3 godzin na wydry, podwodny las wodorostów i ekspozycję otwartego oceanu. Później lunch na Cannery Row.'],['14:00','Jeśli przestanie padać, spacer w Pacific Grove przy Lovers Point. Powrót do Carmel przed wieczorem.']],
    tip:'W kalkulacji przyjęto bieżącą cenę 65 USD od osoby. Potwierdźcie godziny i bilety, kiedy otworzy się sprzedaż na listopad 2027.',
    refs:[['Monterey Bay Aquarium','https://www.montereybayaquarium.org/visit/admission-tickets/']]};
  const asilomar={d:11,title:'Asilomar i Pacific Grove',base:'ca',km:30,time:'45-70 min',food:150,
    path:[hotel.ca[4],'Asilomar Conference Grounds','Asilomar State Beach','Lovers Point Park',hotel.ca[4]],
    steps:[['09:30','Zacznijcie od zabudowań projektu Julii Morgan w Asilomar. Obejrzyjcie dostępne części kompleksu.'],['11:00','Spacer nad oceanem po wyznaczonych ścieżkach.'],['12:30','Lunch w Pacific Grove. Przy dobrej pogodzie krótki postój w Lovers Point i powrót do Carmel.']],
    tip:'Wariant na zamknięcie południowego odcinka CA-1. Zakładamy samodzielny spacer bez biletu. Na parking jest zapas w budżecie transportu.',
    refs:[['Asilomar','https://parks.ca.gov/?page_id=24077'],['Stan Highway 1',road]]};
  const lastNight=[
    {...route[7],title:'Przez Pescadero do San Francisco',base:'last',km:200,time:'4-5 godz.',
      path:[...route[7].path.slice(0,-1),hotel.last[4]],
      steps:[...route[7].steps.slice(0,-1),['16:00','Do 17:30 zatankujcie i oddajcie auto oraz klucze w umówionym miejscu. Ustalcie rozliczenie późniejszych opłat drogowych i dojazd na SFO.'],['18:30','Spokojna kolacja w okolicy. Zostawcie możliwość spotkania bez rezerwacji na sztywną godzinę.']]},
    {...route[8],km:0,time:'Transfer 45-90 min',food:115,path:[hotel.last[4],'San Francisco International Airport'],
      steps:[['09:00','Śniadanie, pożegnanie, krótki spacer i pakowanie.'],['12:30','Po wczesnym lunchu zamówcie przejazd na SFO. Sprawdźcie przewidywany czas dojazdu.'],route[8].steps[2]]}
  ];
  function calculate({wine=false,morning='pair',coast='big',friendLast=true,rate=4.2,esta=true,flight,rental=0,choices={},extras=0}){
    const days=route.map(x=>{
      if(x.d===6 && morning!=='pair')return saturday(morning);
      if(wine && x.d>=7 && x.d<=9)return sonoma[x.d-7];
      if(x.d===11)return coast==='aquarium'?aquarium:coast==='asilomar'?asilomar:x;
      if(friendLast && (x.d===12||x.d===13))return lastNight[x.d-12];
      return x;
    });
    const bases=[...new Set(days.map(x=>x.base).filter(Boolean))].map(id=>{
      const dates=days.filter(x=>x.base===id).map(x=>x.d);
      const [city,name,food,url,,comparison]=hotel[id];
      const options=rates[id];
      const choice=choices[id]??0;
      const [seller,price,meal]=options && typeof choice==='object'?['Własna cena',choice.price,'warunki do potwierdzenia']:options?.[choice]??['Bez opłat',0,''];
      return {id,options,choice,meal,comparison,city,name,price,seller,food,url,start:dates[0],end:dates.at(-1)+1,nights:dates.length};
    });
    const nights=bases.reduce((sum,b)=>sum+b.nights,0);
    const paidNights=bases.filter(b=>b.price>0).reduce((sum,b)=>sum+b.nights,0);
    const km=days.reduce((a,b)=>a+b.km,0);
    const costs=[
      ['Noclegi',bases.reduce((a,b)=>a+b.price,0),'PLN',(nights-paidNights)+' noce prywatne i '+paidNights+' płatnych.'],
      ['Wynajem samochodu',rental,'PLN','Zakładamy bezpłatne użyczenie.'],
      ['Paliwo',Math.ceil(km*0.09/3.785*5.5),'USD',km+' km, spalanie 9 l/100 km i 5,50 USD za galon.'],
      ['Parkingi i opłaty drogowe',85,'USD','Zapas na parkingi poza hotelami i opłaty naliczane po przejeździe.'],
      ['Transfery i przejazdy po SF',friendLast?210:165,'USD',friendLast?'Dwa przejazdy między SFO a miastem i komunikacja w SF.':'Dojazd z SFO do miasta, komunikacja w SF i powrót na SFO z Millbrae.'],
      ['Posiłki na co dzień',days.reduce((a,b)=>a+b.food,0),'USD','Z podatkami, napiwkami i zapasem po 25 USD na parę za każde śniadanie w SF. Kolacja rocznicowa osobno.'],
      ['Rocznica w Carmel',320,'USD','Degustacja 80 USD i kolacja 240 USD łącznie dla dwojga.'],
      wine?['Sonoma',240,'USD','di Rosa 2 × 25 USD, degustacja 2 × 85 USD i 20 USD na park historyczny.']:['Yosemite',235,'USD','35 USD za auto i 2 × 100 USD dla osób spoza USA bez odpowiedniego karnetu.'],
      ['Wybrzeże',20+(coast==='aquarium'?130:coast==='asilomar'?0:10),'USD','Point Lobos i Natural Bridges po 10 USD za auto. '+(coast==='aquarium'?'Akwarium 2 × 65 USD.':coast==='asilomar'?'Asilomar bez biletu.':'Pfeiffer Big Sur 10 USD za auto.')],
      ['ESTA',esta?81.24:0,'USD',esta?'Dwa nowe wnioski po 40,62 USD, jeśli potrzebne.':'Zakładamy ważne uprawnienia do podróży.'],
      ['Polisa turystyczna',550,'PLN','Szacunek dla pary. Ubezpieczenie pożyczonego auta sprawdźcie osobno.'],
      ['Dopłaty',extras,'PLN','Dodatkowa polisa auta, łańcuchy, prezent, specjalny stolik lub inne wydatki według własnej wyceny.'],
      ['Internet i dojazd do WAW',400,'PLN','Orientacyjnie 100 zł na eSIM i 300 zł na transport w Polsce w obie strony.']
    ].map(([label,amount,unit,desc])=>({label,amount,unit,desc,pln:Math.round(amount*(unit==='USD'?rate:1))}));
    const ground=costs.reduce((sum,c)=>sum+c.pln,0);
    const reserve=Math.ceil(ground/10);
    return {days,bases,nights,paidNights,km,costs,ground,reserve,total:ground+reserve+flight};
  }
  return {calculate,hotel,budgetTarget};
})();
if(typeof module!=='undefined') module.exports=California;
