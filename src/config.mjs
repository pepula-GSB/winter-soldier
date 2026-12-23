export const WEP={
 kar:{n:'Kar98k',d:'Precyzyjny strzał w najbliższego, przebija kilku skrzatów',cd:[1.05,.95,.85,.75,.62],dmg:[30,36,44,52,64],pierce:[2,3,3,4,5],shots:[1,1,2,2,3],rng:15},
 mp40:{n:'MP40',d:'Szybki ogień na krótki dystans, idealny na roje',cd:[.15,.13,.115,.1,.085],dmg:[9,10,12,14,16],rng:11},
 stg:{n:'StG 44',d:'Seria 3 strzałów na średni dystans, dobra na wszystko',cd:[.85,.78,.7,.62,.55],dmg:[14,17,20,24,29],cnt:[3,3,4,4,5],rng:16},
 mg42:{n:'MG42',d:'Ogromna szybkostrzelność, ale strzela tylko gdy stoisz w miejscu',cd:[.075,.068,.062,.056,.05],dmg:[11,12,14,16,19],rng:17},
 gren:{n:'Granaty',d:'Automatyczny rzut granatem trzonkowym w tłum',cd:[3,2.7,2.4,2.1,1.8],dmg:[50,60,72,86,105],cnt:[1,1,2,2,3],rad:[2.4,2.6,2.8,3.1,3.5],rng:13},
 pz:{n:'Panzerschreck',d:'Rakieta w najgrubszy cel, ogromny wybuch',cd:[4,3.6,3.2,2.8,2.4],dmg:[110,135,165,200,250],rad:[3.2,3.4,3.6,3.9,4.3],cnt:[1,1,2,2,3],rng:19},
 bay:{n:'Bagnet',d:'Automatyczne cięcie dookoła, gdy skrzaty podejdą blisko; odrzuca je',cd:[1,.9,.8,.7,.6],dmg:[30,38,48,60,75],rad:[2.2,2.4,2.6,2.8,3.1]},
 mine:{n:'Miny',d:'Zostawiasz za sobą minę, która wybucha, gdy skrzat na nią wejdzie',cd:[3.5,3.1,2.7,2.3,1.9],dmg:[60,75,90,110,130],rad:[2.4,2.6,2.8,3,3.3],max:[8,10,12,14,16]},
 snip:{n:'Snajperka',d:'Czerwony pocisk przez całą mapę: namierza skrzaty specjalne (zielarz, mroźny, kamikaze, z prezentami, Krampus)',cd:[3.2,2.9,2.6,2.3,2],dmg:[150,190,240,300,380]},
 flame:{n:'Miotacz ognia',d:'Ciągły stożek ognia, pali wszystko z bliska',dps:[38,48,60,75,95],rng:[3.6,3.9,4.2,4.5,5]}};
export const PAS={
 dmg:{n:'Amunicja świąteczna',d:'+15% obrażeń',max:5},rate:{n:'Szybkie przeładowanie',d:'+10% szybkostrzelności',max:5},
 spd:{n:'Buty z kolcami',d:'+10% szybkości ruchu',max:5},hp:{n:'Gruby płaszcz',d:'+25 max HP i leczenie',max:5},
 mag:{n:'Magnes na pierniki',d:'+60% zasięgu zbierania',max:4},regen:{n:'Grzaniec',d:'+0,6 HP na sekundę',max:4},
 armor:{n:'Hełm z podszewką',d:'−10% otrzymywanych obrażeń',max:4},
 fire:{n:'Zapalające pociski',d:'Trafione skrzaty płoną przez 2 s',max:3},ric:{n:'Rykoszet',d:'Kule odbijają się do kolejnego skrzata (+1 odbicie na poziom)',max:3},
 crit:{n:'Oko strzelca',d:'+6% szans na trafienie krytyczne (×2 obrażeń)',max:5},vamp:{n:'Racja żywnościowa',d:'Zabójstwa leczą: do 1 HP na sekundę na poziom',max:3},
 pack:{n:'Lżejszy plecak',d:'Ślizg odnawia się 20% szybciej; od poziomu 2 podwójny skok',max:3},luck:{n:'Szczęściarz',d:'Grzaniec, Panzerschokolade i radiostacja wypadają częściej',max:3}};
export const MAXW=4,MAXP=5;
export const ULT={stuka:{n:'Nalot Stukasów',d:'Po chwili 8 wybuchów w linii przed tobą',cd:60},trench:{n:'Okop',d:'4 s w okopie: nie ruszasz się, −50% obrażeń, +50% szybkostrzelności',cd:45},
 flare:{n:'Flara',d:'Spowalnia skrzaty w promieniu 12 m o 60% na 4 s',cd:40},whistle:{n:'Gwizdek sierżanta',d:'Odrzuca, rani i na chwilę ogłusza wszystko w promieniu 6 m',cd:30}};
export const ROLES={medic:{n:'Sanitariusz',d:'Podnosisz rannych 2× szybciej i leczysz kolegów obok siebie (2 HP/s, 4 m)'},
 radio:{n:'Radiooperator',d:'Gdy jesteś do 6 m od kolegi, oboje strzelacie o 15% szybciej'},
 eng:{n:'Inżynier',d:'Rozstawia osłonę: ty i koledzy do 5 m od ciebie dostajecie o 15% mniej obrażeń'}};
export const SPECIAL=new Set(['healer','frost','kami','thrower','krampus','nut']);
