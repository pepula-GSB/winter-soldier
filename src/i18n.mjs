// ---------- i18n: Polish source text -> English, applied to the DOM ----------
const I18N_EN={
'W trakcie walki losowo pojawiają się wydarzenia i minibossowie. Złote kręgi oznaczają cele, niebieskie — zagrożenia lodowe. Zabezpiecz zrzut, zbierz 3 zapasy lub przeżyj zamieć. Miniboss ucieka po 30 sekundach; pokonanie daje XP i skrzynię z jednym ulepszeniem.':'Random events and minibosses appear during combat. Gold circles mark objectives; blue ones mark ice hazards. Secure a drop, collect 3 caches or survive the storm. Minibosses retreat after 30 seconds; defeat one for XP and a chest containing one upgrade.',
'Jakość grafiki':'Graphics quality','Automatyczna':'Automatic','Niska':'Low','Średnia':'Medium','Wysoka':'High',
'Połączenie z założycielem pokoju przerwane':'Connection to the room host was lost',
'Nie udało się wybrać ulepszenia. Spróbuj ponownie.':'Could not select the upgrade. Try again.',
'Inna wersja gry. Odśwież stronę u wszystkich graczy.':'Different game version. All players should reload the page.',
'Gra wieloosobowa jest niedostępna (brak biblioteki sieciowej).':'Multiplayer unavailable (network library could not load).',

// Winter interface
'Gra solo':'Solo play','Gra wieloosobowa':'Multiplayer','Przetrwaj sam':'Survive alone','Oddział do 5 graczy':'Squad of up to 5 players',
'Nakrycie głowy':'Headgear','Rozpocznij rozgrywkę':'Deploy','Zdrowie':'Health','Czas':'Time','Wynik':'Score','Front':'Front',
'Przygotuj się':'Get ready','Rozgrywka zaraz się rozpocznie':'The game is about to begin','Do boju!':'Into battle!','Oddział, do boju!':'Squad, into battle!',
'Wybierz ulepszenie':'Choose an upgrade','Twój ekwipunek':'Your equipment','Odnowienie':'Cooldown',
// HUD / overlays
'Pomocnik':'Helper','bunkier':'bunker','Boss':'Boss','Mikołaj':'Santa','Król':'King',
'Jesteś ranny. Kolega musi podejść i postać przy tobie 3 sekundy.':'You are wounded. A comrade must stand next to you for 3 seconds.',
'Poziom':'Level','skrzatów':'gnomes','skrzatów nadchodzi':'gnomes incoming','Trudność':'Difficulty','Król Skrzatów':'Gnome King','Święty Mikołaj':'Santa Claus',
'Ślizg':'Slide','Skok':'Jump','Muzyka':'Music','Efekty':'Effects','Wejdź do bunkra (E)':'Enter bunker (E)',
'Kliknij albo naciśnij dowolny klawisz':'Click or press any key','Podaj nick':'Enter your nickname','Dalej':'Continue',
'Nick widzą inni gracze w trybie wieloosobowym i zapisuje się w tabeli wyników.':'Other players see your nickname in multiplayer, and it is saved in the high scores.',
'Ładowanie modelu…':'Loading model…','Opcje':'Options','Wyjdź':'Quit','Czapka':'Headgear','Mundur':'Uniform','Pierwsza broń':'First weapon',
'Załóż pokój':'Create room','Dołącz':'Join','Zmień nick':'Change nickname',
'WASD / strzałki: ruch · Spacja: skok · Shift: ślizg · Q: ultimate · E: bunkier · P: pauza (solo) · Strzelanie jest automatyczne':'WASD / arrows: move · Space: jump · Shift: slide · Q: ultimate · E: bunker · P: pause (solo) · Shooting is automatic',
'Na telefonie: lewy kciuk to joystick, po prawej skok, ślizg i ULT':'On a phone: left thumb is the joystick, jump, slide and ULT are on the right',
'Jak grać':'How to play',
'Skrzaty przejęły las. Trzymaj linię jak najdłużej, zbieraj pierniki, wbijaj poziomy i składaj arsenał. Uważaj na niebieskich skrzatów z workami: rzucają prezentami-bombami, uciekaj z czerwonego koła. Czerwoni skrzaci z czarną paczką to kamikaze: zestrzel ich, zanim dobiegną, bo wybuchają. Rzadziej trafisz na mroźnego skrzata (niebieskie koło: uciekaj albo skacz, bo zamraża) i zielarza z latarnią, który leczy inne skrzaty – jego bij pierwszego. Dziadek do orzechów strzela orzechami po prostej: zrób unik w bok. Po pokonaniu 2 bossów możesz zwerbować pomocnika w bunkrze. Pierwszy boss przychodzi po 2 minutach, kolejny 105 s po jego pokonaniu. Fale zmieniają tempo i skład, a elitarni przeciwnicy mają 2,6× więcej HP. Liczą się punkty. Możesz grać sam albo w oddziale do 5 osób: jeden zakłada pokój, reszta dołącza kodem.':
'Gnomes have taken the forest. Hold the line as long as you can, collect gingerbread, level up and build your arsenal. Watch out for blue gnomes with sacks: they throw bomb presents, so get out of the red circle. Red gnomes with a black parcel are kamikazes: shoot them before they reach you, because they explode. Rarer are the frost gnome (blue circle: run or jump, it freezes you) and the herbalist with a lantern who heals other gnomes – hit him first. The nutcracker fires walnuts in a straight line: sidestep them. Defeat 2 bosses to recruit a helper in the bunker. The first boss arrives after 2 minutes, and the next 105 seconds after its defeat. Waves vary in pace and composition; elite enemies have 2.6× HP. Points count. Play alone or in a squad of up to 5: one player creates a room, the others join with the code.',
'← Wróć do menu':'← Back to menu','Pokój':'Room','Kod pokoju – podaj go kolegom:':'Room code – give it to your friends:','Kopiuj kod':'Copy code',
'Twoja specjalizacja oddziałowa':'Your squad role','Jestem gotowy':'I\'m ready','Awans!':'Level up!','Wybierz ulepszenie (klawisze 1–3)':'Choose an upgrade (keys 1–3)',
'Bunkier':'Bunker','Wyjdź z bunkra':'Leave bunker','Pauza':'Pause','Wracam na front':'Back to the front','Poległeś':'You fell','Najlepsze wyniki':'High scores',
'Jeszcze raz':'Play again','Dźwięk':'Sound','Głośność muzyki':'Music volume','Głośność efektów':'Effects volume','Rozpocznij':'Start','np. Hans':'e.g. Hans','KOD':'CODE',
'Język':'Language','Język: Polski':'Language: Polski',
// weapons
'Granaty':'Grenades','Bagnet':'Bayonet','Miny':'Mines','Snajperka':'Sniper rifle','Miotacz ognia':'Flamethrower',
'Precyzyjny strzał w najbliższego, przebija kilku skrzatów':'Precise shot at the nearest gnome, pierces several',
'Szybki ogień na krótki dystans, idealny na roje':'Fast short-range fire, ideal against swarms',
'Ogromna szybkostrzelność, ale strzela tylko gdy stoisz w miejscu':'Huge rate of fire, but only fires while you stand still',
'Automatyczny rzut granatem trzonkowym w tłum':'Automatically throws a stick grenade into the crowd',
'Rakieta w najgrubszy cel, ogromny wybuch':'Rocket at the toughest target, huge explosion',
'Automatyczne cięcie dookoła, gdy skrzaty podejdą blisko; odrzuca je':'Automatic slash around you when gnomes get close; knocks them back',
'Zostawiasz za sobą minę, która wybucha, gdy skrzat na nią wejdzie':'Leaves a mine behind you that explodes when a gnome steps on it',
'Czerwony pocisk przez całą mapę: namierza skrzaty specjalne (zielarz, mroźny, kamikaze, z prezentami, Krampus)':'Red round across the whole map: targets special gnomes (herbalist, frost, kamikaze, present thrower, nutcracker, Krampus)',
'Ciągły stożek ognia, pali wszystko z bliska':'Continuous cone of fire, burns everything up close','Seria 3 strzałów na średni dystans, dobra na wszystko':'3-round bursts at medium range, good all-rounder',
// passives
'Amunicja świąteczna':'Holiday ammo','+12% obrażeń':'+12% damage','Szybkie przeładowanie':'Quick reload','+8,5% szybkostrzelności':'+8.5% fire rate',
'Buty z kolcami':'Spiked boots','+7% szybkości ruchu':'+7% move speed','Gruby płaszcz':'Thick greatcoat','+22 max HP i leczenie':'+22 max HP and a heal',
'Magnes na pierniki':'Gingerbread magnet','+40% zasięgu zbierania':'+40% pickup range','Grzaniec':'Mulled wine','+0,45 HP na sekundę':'+0.45 HP per second',
'Hełm z podszewką':'Lined helmet','−8% otrzymywanych obrażeń':'−8% damage taken','Zapalające pociski':'Incendiary rounds','Trafione skrzaty płoną przez 2 s':'Hit gnomes burn for 2 s',
'Rykoszet':'Ricochet','Kule odbijają się do kolejnego skrzata (+1 odbicie na poziom)':'Bullets bounce to another gnome (+1 bounce per level)',
'Oko strzelca':'Marksman\'s eye','+5% szans na trafienie krytyczne (×2 obrażeń)':'+5% critical hit chance (×2 damage)',
'Racja żywnościowa':'Field ration','Zabójstwa leczą: do 0,8 HP na sekundę na poziom':'Kills heal you: up to 0.8 HP per second per level',
'Lżejszy plecak':'Lighter backpack','Ślizg odnawia się 20% szybciej; od poziomu 2 podwójny skok':'Slide recharges 20% faster; double jump from level 2',
'Szczęściarz':'Lucky one','Grzaniec, Panzerschokolade i radiostacja wypadają częściej':'Mulled wine, Panzerschokolade and the radio drop more often','Ostrzał moździerzy!':'Mortar barrage!',
// ultimates
'Nalot Stukasów':'Stuka Raid','Po chwili 8 wybuchów w linii przed tobą':'After a moment, 8 explosions in a line ahead of you','Okop':'Foxhole',
'4 s w okopie: nie ruszasz się, −50% obrażeń, +50% szybkostrzelności':'4 s in a foxhole: you can\'t move, −50% damage taken, +50% fire rate',
'Flara':'Flare','Spowalnia skrzaty w promieniu 12 m o 60% na 4 s':'Slows gnomes within 12 m by 60% for 4 s','Gwizdek sierżanta':'Sergeant\'s whistle',
'Odrzuca, rani i na chwilę ogłusza wszystko w promieniu 6 m':'Knocks back, damages and briefly stuns everything within 6 m',

// roles
'Sanitariusz':'Medic','Podnosisz rannych 2× szybciej i leczysz kolegów obok siebie (1,35 HP/s, 4 m)':'You revive the wounded 2× faster and heal nearby comrades (1.35 HP/s, 4 m)',
'Radiooperator':'Radio operator','Gdy jesteś do 6 m od kolegi, oboje strzelacie o 12% szybciej':'Within 6 m of a comrade, you both fire 12% faster',
'Inżynier':'Engineer','Rozstawia osłonę: ty i koledzy do 5 m od ciebie dostajecie o 13% mniej obrażeń':'Sets up cover: you and comrades within 5 m take 13% less damage',
// looks
'Żołnierz':'Soldier','Płaszcz':'Greatcoat','Kombinezon zimowy':'Winter suit','Mundur tropikalny':'Tropical uniform','Biały Stahlhelm':'White Stahlhelm','Wełniana czapka':'Wool cap','Czarna furażerka':'Black side cap','Czarna kurtka pancerniaka':'Black tanker jacket','Bluza maskująca':'Camouflage smock','Parka':'Parka','Sumpftarnmuster':'Sumpftarnmuster','Poprzedni':'Previous','Następny':'Next',
// helpers
'Strzelec':'Rifleman','Szturmowiec':'Stormtrooper','Kaemista':'Machine gunner','Grenadier':'Grenadier',
'Celne strzały z dystansu, przebija kilku skrzatów':'Accurate long-range shots, pierces several gnomes','Seria z bliska, kosi roje':'Close-range bursts, mows down swarms',
'Ogromna szybkostrzelność, zatrzymuje się, żeby strzelać':'Huge rate of fire, stops to shoot','Rzuca granatami w tłum, odpycha skrzaty':'Throws grenades into the crowd, knocks gnomes back',
// misc
'Nie udało się wczytać modelu':'Could not load the model','Święty Mikołaj nadchodzi! Uważaj na wielkie prezenty':'Santa Claus is coming! Watch out for the big presents',
'Król Skrzatów nadchodzi!':'The Gnome King is coming!','2 bossów pokonanych! Pomocnik czeka w bunkrze (złoty słup światła)':'2 bosses defeated! A helper is waiting in the bunker (golden pillar of light)',
'Wybrana broń startowa':'Selected starting weapon','Broń startowa':'Starting weapon',
'Wybierz pomocnika. Ma jedną broń i idzie za tobą. Jeśli polegnie, możecie tu wrócić po nowego.':'Choose a helper. They carry one weapon and follow you. If they fall, you can come back for a new one.',
'Gra toczy się dalej, gdy tu jesteś!':'The game keeps going while you are in here!','Trzymaj linię!':'Hold the line!',
'Nowa broń':'New weapon','Nowe wyposażenie':'New equipment','Kubek grzańca':'Mug of mulled wine','Leczy 35 HP':'Heals 35 HP','Zapasy':'Supplies','Zapasy (+35 HP)':'Supplies (+35 HP)',
'Ultimate odblokowane! Wybierz jedno':'Ultimate unlocked! Choose one','Oddział poległ':'Squad wiped out','Nowy rekord!':'New record!',
'punktów':'points','przetrwany czas':'time survived','poziom':'level','trudność':'difficulty','Wyjdź z gry':'Quit game','Uruchom ponownie':'Restart',
'założyciel':'host','Specjalizacja oddziałowa':'Squad role','Twoja specjalizacja':'Your role','✓ Gotowy (kliknij, by cofnąć)':'✓ Ready (click to undo)','✓ gotowy':'✓ ready',
'czeka':'waiting','Twój pokój':'Your room','Skopiowano kod':'Code copied','Kod pokoju ma 4 znaki.':'The room code has 4 characters.','Nie ma pokoju o tym kodzie.':'There is no room with that code.',
'Gra wieloosobowa jest niedostępna (brak biblioteki sieciowej).':'Multiplayer is unavailable (network library missing).','Łączenie z serwerem pokoi…':'Connecting to the room server…',
'Nie udało się założyć pokoju. Sprawdź internet i spróbuj ponownie.':'Could not create the room. Check your connection and try again.','Gra w tym pokoju już trwa.':'A game is already running in this room.',
'Pokój jest pełny (max 5 graczy).':'The room is full (max 5 players).','Łączenie…':'Connecting…','Nie udało się połączyć z pokojem. Sprawdź kod albo spróbuj ponownie.':'Could not connect to the room. Check the code or try again.',
'Połączenie z założycielem pokoju przerwane':'Connection to the room host was lost','Rozłączono z pokojem.':'Disconnected from the room.',
'Nie udało się połączyć. Sprawdź internet i spróbuj ponownie.':'Could not connect. Check your connection and try again.','Nie można dołączyć.':'Unable to join.',
'Zamrożony!':'Frozen!','szybciej biegasz i strzelasz':'you run and shoot faster','osłona −13%':'cover −13%','ranny':'wounded','graczy':'players','Grasz jako':'Playing as','(ty)':'(you)',
'Ultimate · odnowienie':'Ultimate · cooldown','klawisz Q':'key Q','Broń':'Weapon','Wyposażenie':'Equipment','mocniej, szybciej':'stronger, faster','+1 pocisk':'+1 projectile',
'Rekord:':'Record:','pkt':'pts','Oddział:':'Squad:','Wersja':'Version','aktualna':'up to date','gotowa.':'ready.','Aktualizacja':'Update','Pobieram aktualizację':'Downloading update',
'Wszyscy gotowi – możesz startować.':'Everyone is ready – you can start.','Graczy:':'Players:','Czekam na gotowość':'Waiting for ready',
'Czekamy na pozostałych i na start założyciela.':'Waiting for the others and for the host to start.','Wybierz specjalizację i kliknij „Jestem gotowy”.':'Choose a role and click “I\'m ready”.',
'Czekamy, aż wszyscy klikną „Jestem gotowy”:':'Waiting for everyone to click “I\'m ready”:','Czekam, aż wybiorą ulepszenie:':'Waiting for upgrade picks:',
'Trzymajcie linię!':'Hold the line!','żołnierzy.':'soldiers.','Oddział':'Squad','skrzaty silniejsze i szybsze':'gnomes are stronger and faster','Król pokonany!':'King defeated!',
'Święty Mikołaj pokonany!':'Santa Claus defeated!','Nalot Stukasów!':'Stuka Raid!','jest ranny!':'is wounded!','Günther Fësto wchodzi na scenę!':'Günther Fësto takes the stage!','Günther Fësto schodzi ze sceny':'Günther Fësto leaves the stage','DJ na 41 s':'DJ for 41 s','Günther Fësto!':'Günther Fësto!','Rzadka':'Rare','Epicka':'Epic','Legendarna':'Legendary','obrażeń tej broni':'damage for this weapon','ulepszenie':'upgrade','mocniejsze':'stronger','Szał':'Frenzy','Szał! Wszyscy strzelają 2× szybciej':'Frenzy! Everyone fires 2× faster','Magnes! Wszystkie pierniki lecą do oddziału':'Magnet! All gingerbread flies to the squad','Skrzynia!':'Chest!','Złota skrzynia!':'Golden chest!','Skrzynia disco!':'Disco chest!','Awans! Wybór ulepszenia po imprezie':'Level up! Pick your upgrade after the party','otwiera skrzynię':'opens a chest','Złota skrzynia':'Golden chest','Ranny':'Wounded','wraca do walki!':'is back in the fight!','opuścił grę':'left the game',
'dołącza do oddziału':'joins the squad','poległ. Możecie zwerbować nowego w bunkrze.':'has fallen. You can recruit a new one in the bunker.',
'uratowany z kosza Krampusa!':'rescued from Krampus\'s basket!','Krampus porwał':'Krampus snatched','Zestrzelcie go!':'Shoot him down!','Krampus porzucił':'Krampus dumped',
'daleko od oddziału!':'far from the squad!','Krampus wyszedł z lasu. Poluje na:':'Krampus came out of the forest. He is hunting:',
'Oddział ma już pomocnika:':'The squad already has a helper:','Może być tylko jeden.':'There can be only one.','Pokonajcie jeszcze':'Defeat','Króla Skrzatów, żeby zwerbować pomocnika.':'more Gnome King to recruit a helper.',
'Królów Skrzatów, żeby zwerbować pomocnika.':'more Gnome Kings to recruit a helper.','Dziadek do orzechów':'Nutcracker',
};
export let LANG=(()=>{try{const v=localStorage.getItem('ws.lang');if(v==='pl'||v==='en')return v}catch(e){}return (navigator.language||'').toLowerCase().startsWith('pl')?'pl':'en'})();
const I18N_KEYS=Object.keys(I18N_EN).sort((a,b)=>b.length-a.length);
const I18N_RX=new RegExp('(?<![\\p{L}\\p{N}])('+I18N_KEYS.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?![\\p{L}\\p{N}])','gu');
const I18N_CACHE=new Map();
const I18N_RULES=[[/^Oddział (\d+) żołnierzy\. Trzymajcie linię!$/,'A squad of $1 soldiers. Hold the line!']];
function trEN(s){if(!s||!/\p{L}/u.test(s))return s;let r=I18N_CACHE.get(s);if(r!==undefined)return r;
 for(const[rx,rp]of I18N_RULES)if(rx.test(s.trim())){r=s.trim().replace(rx,rp);I18N_CACHE.set(s,r);return r}
 r=I18N_EN[s.trim()]!=null?s.replace(s.trim(),I18N_EN[s.trim()]):s.replace(I18N_RX,m=>I18N_EN[m]);
 if(I18N_CACHE.size>4000)I18N_CACHE.clear();I18N_CACHE.set(s,r);return r}
const I18N_ATTR=['placeholder','aria-label','title'];
function trNode(n){if(n.nodeType===3){const p=n.parentNode;if(p&&(p.nodeName==='SCRIPT'||p.nodeName==='STYLE'))return;
  if(n.__en===undefined||n.data!==n.__en)n.__pl=n.data;
  if(LANG==='en'){const e=trEN(n.__pl);n.__en=e;if(n.data!==e)n.data=e}else{n.__en=n.__pl;if(n.data!==n.__pl)n.data=n.__pl}}
 else if(n.nodeType===1){for(const a of I18N_ATTR){if(!n.hasAttribute(a))continue;const k='__pl_'+a,v=n.getAttribute(a);if(n[k]===undefined||(v!==n[k]&&v!==n['__en_'+a]))n[k]=v;const out=LANG==='en'?trEN(n[k]):n[k];n['__en_'+a]=out;if(v!==out)n.setAttribute(a,out)}
  for(const c of n.childNodes)trNode(c)}}
export function trAll(){trNode(document.body);document.documentElement.lang=LANG}
new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData')trNode(m.target);else if(m.type==='attributes')trNode(m.target);else for(const n of m.addedNodes)trNode(n)}})
 .observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:I18N_ATTR});
export function setLang(l){LANG=l;try{localStorage.setItem('ws.lang',l)}catch(e){}trAll()}
export const LOCALE=()=>LANG==='en'?'en-US':'pl-PL';

