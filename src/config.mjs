export const WEP={
 kar:{n:'Kar98k',d:'Precyzyjny strzał w najbliższego, przebija kilku skrzatów',cd:[.88,.82,.77,.71,.65],dmg:[36,43,50,59,68],pierce:[2,2,3,3,4],shots:[1,1,1,2,2],rng:15},
 mp40:{n:'MP40',d:'Szybki ogień na krótki dystans, idealny na roje',cd:[.18,.165,.15,.135,.12],dmg:[10,12,14,16,19],rng:11},
 stg:{n:'StG 44',d:'Seria 3 strzałów na średni dystans, dobra na wszystko',cd:[.90,.82,.76,.69,.65],dmg:[17,20,22,25,29],cnt:[3,3,4,4,5],rng:16},
 mg42:{n:'MG42',d:'Ogromna szybkostrzelność, ale strzela tylko gdy stoisz w miejscu',cd:[.10,.09,.083,.075,.068],dmg:[12,14,16,17,19],rng:17},
 gren:{n:'Granaty',d:'Automatyczny rzut granatem trzonkowym w tłum',cd:[3,2.8,2.55,2.3,2.1],dmg:[48,57,65,78,91],cnt:[1,1,2,2,3],rad:[2.25,2.45,2.65,2.9,3.1],rng:13},
 pz:{n:'Panzerschreck',d:'Rakieta w najgrubszy cel, ogromny wybuch',cd:[3.8,3.5,3.25,3,2.75],dmg:[100,125,150,175,205],rad:[2.9,3.1,3.3,3.55,3.8],cnt:[1,1,1,2,2],rng:19},
 bay:{n:'Bagnet',d:'Automatyczne cięcie dookoła, gdy skrzaty podejdą blisko; odrzuca je',cd:[1,.94,.87,.80,.72],dmg:[32,40,49,60,73],rad:[2.2,2.4,2.6,2.8,3]},
 mine:{n:'Miny',d:'Zostawiasz za sobą minę, która wybucha, gdy skrzat na nią wejdzie',cd:[3.3,3,2.7,2.45,2.2],dmg:[64,77,92,107,125],rad:[2.3,2.5,2.7,2.9,3.15],max:[7,9,11,13,15]},
 snip:{n:'Snajperka',d:'Czerwony pocisk przez całą mapę: namierza skrzaty specjalne (zielarz, mroźny, kamikaze, z prezentami, Krampus)',cd:[3.3,3.1,2.85,2.6,2.35],dmg:[125,155,190,225,270]},
 flame:{n:'Miotacz ognia',d:'Ciągły stożek ognia, pali wszystko z bliska',dps:[52,64,78,93,110],rng:[3.7,4,4.3,4.6,5]}};
export const PAS={
 dmg:{n:'Amunicja świąteczna',d:'+12% obrażeń',max:5},rate:{n:'Szybkie przeładowanie',d:'+8,5% szybkostrzelności',max:5},
 spd:{n:'Buty z kolcami',d:'+7% szybkości ruchu',max:5},hp:{n:'Gruby płaszcz',d:'+22 max HP i leczenie',max:5},
 mag:{n:'Magnes na pierniki',d:'+40% zasięgu zbierania',max:4},regen:{n:'Grzaniec',d:'+0,45 HP na sekundę',max:4},
 armor:{n:'Hełm z podszewką',d:'−8% otrzymywanych obrażeń',max:4},
 fire:{n:'Zapalające pociski',d:'Trafione skrzaty płoną przez 2 s',max:3},ric:{n:'Rykoszet',d:'Kule odbijają się do kolejnego skrzata (+1 odbicie na poziom)',max:3},
 crit:{n:'Oko strzelca',d:'+5% szans na trafienie krytyczne (×2 obrażeń)',max:5},vamp:{n:'Racja żywnościowa',d:'Zabójstwa leczą: do 0,8 HP na sekundę na poziom',max:3},
 pack:{n:'Lżejszy plecak',d:'Ślizg odnawia się 20% szybciej; od poziomu 2 podwójny skok',max:3},luck:{n:'Szczęściarz',d:'Grzaniec, Panzerschokolade i radiostacja wypadają częściej',max:3}};
export const MAXW=4,MAXP=5;
export const ULT={stuka:{n:'Nalot Stukasów',d:'Po chwili 8 wybuchów w linii przed tobą',cd:55},trench:{n:'Okop',d:'4 s w okopie: nie ruszasz się, −50% obrażeń, +50% szybkostrzelności',cd:40},
 flare:{n:'Flara',d:'Spowalnia skrzaty w promieniu 12 m o 60% na 4 s',cd:32},whistle:{n:'Gwizdek sierżanta',d:'Odrzuca, rani i na chwilę ogłusza wszystko w promieniu 6 m',cd:28}};
export const ROLES={medic:{n:'Sanitariusz',d:'Podnosisz rannych 2× szybciej i leczysz kolegów obok siebie (1,35 HP/s, 4 m)'},
 radio:{n:'Radiooperator',d:'Gdy jesteś do 6 m od kolegi, oboje strzelacie o 12% szybciej'},
 eng:{n:'Inżynier',d:'Rozstawia osłonę: ty i koledzy do 5 m od ciebie dostajecie o 13% mniej obrażeń'}};
export const SPECIAL=new Set(['healer','frost','kami','thrower','krampus','nut','iceguard','nutcaptain']);

// Evolutions reward deliberate builds and use actual levels (rarity does not
// satisfy a missing level). All effects are simulated on the host.
export const EVOLUTIONS=Object.freeze({
 kar:{p:'crit',n:'Łowca elit',d:'+35% obrażeń pocisków przeciw elitom i bossom.'},
 mp40:{p:'spd',n:'Szturm w ruchu',d:'W ruchu: −20% czasu pomiędzy strzałami.'},
 stg:{p:'rate',n:'Ogień przełamujący',d:'Ostatni pocisk każdej serii przebija do 3 celów i zadaje +20% obrażeń.'},
 mg42:{p:'armor',n:'Ogień zaporowy',d:'Trafienia spowalniają wrogów o 60% na 0,45 s (poza bossami i Krampusem).'},
 gren:{p:'fire',n:'Granaty zapalające',d:'Wybuch podpala trafione cele na 2 s (do 24% obrażeń granatu, bez kumulacji).'},
 pz:{p:'dmg',n:'Fala uderzeniowa',d:'Wybuch odrzuca o 40% silniej i ogłusza na 0,4 s (poza bossami i Krampusem).'},
 bay:{p:'vamp',n:'Walka o przetrwanie',d:'Cięcie, które zabije przynajmniej jednego wroga, leczy 2 HP (maks. raz na sekundę).'},
 mine:{p:'pack',n:'Pole pułapek',d:'Miny uzbrajają się po 0,25 s zamiast 0,6 s i zasięg wykrycia rośnie z 0,55 do 1,2 m (plus promień celu).'},
 snip:{p:'ric',n:'Strzał poszukujący',d:'Po trafieniu elity, bossa lub celu specjalnego pocisk może raz skręcić do kolejnego takiego celu w 8 m, zadając 65% dalszych obrażeń.'},
 flame:{p:'regen',n:'Ciepło frontu',d:'Gdy ogień faktycznie trafia wrogów, odzyskujesz dodatkowo 0,8 HP/s.'}
});
export function evolved(p,k){
 const e=EVOLUTIONS[k];return !!(e&&p?.w?.[k]>=5&&p?.p?.[e.p]>=3);
}
export function evolutionInfo(p,kind,k,preview=false){
 const w=kind==='w'?k:kind==='p'?Object.keys(EVOLUTIONS).find(w=>EVOLUTIONS[w].p===k):null;
 if(!w||!Object.hasOwn(EVOLUTIONS,w))return null;
 const e=EVOLUTIONS[w],wl=p?.w?.[w]||0,pl=p?.p?.[e.p]||0;
 const blocked=(!wl&&Object.keys(p?.w||{}).length>=MAXW)||(!pl&&Object.keys(p?.p||{}).length>=MAXP);
 const active=evolved(p,w),unlocks=!active&&preview&&wl+(kind==='w'?1:0)>=5&&pl+(kind==='p'?1:0)>=3;
 return {w,n:e.n,d:e.d,active,unlocks,blocked,recipe:WEP[w].n+' '+wl+'/5 + '+PAS[e.p].n+' '+Math.min(pl,3)+'/3'};
}
