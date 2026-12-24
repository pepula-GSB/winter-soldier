# Winter Soldier

![Winter Soldier](assets/splash.jpg)

Przeglądarkowa gra w stylu survivor (Megabonk / Vampire Survivors) w 3D. Żołnierz w zimowym lesie odpiera hordy świątecznych skrzatów, sam albo w oddziale do 5 osób. Gra działa na komputerze i na telefonie, bez instalacji.

![Warianty postaci](assets/postacie.png)

## Jak grać

- **Ruch:** WASD lub strzałki · na telefonie lewy kciuk (joystick)
- **Skok:** Spacja · przycisk SKOK
- **Ultimate:** Q · przycisk ULT
- **Ślizg:** Shift · przycisk ŚLIZG
- **Bunkier:** E przy drzwiach · przycisk „Wejdź do bunkra”
- **Pauza:** P lub Esc (tylko solo)
- Strzelanie jest automatyczne, w najbliższego skrzata.

Gra trwa, dopóki nie zginiesz. Liczą się punkty: za czas przeżycia i za zabitych przeciwników. Najlepsze wyniki zapisują się w przeglądarce.

## Gra wieloosobowa (do 5 graczy)

- Przy włączeniu gra pyta o **nick** (zapamiętuje ostatni).
- Jeden gracz klika **Załóż pokój** i podaje kolegom 4-znakowy kod, reszta wpisuje go i klika **Dołącz**. Założyciel startuje grę, gdy wszyscy są w lobby.
- Każdy ma własny wygląd, broń startową, bronie i ulepszenia. Doświadczenie jest wspólne: przy awansie każdy wybiera swoje ulepszenie, a gra czeka na wszystkich.
- Ranny żołnierz leży, dopóki kolega nie postoi przy nim 3 sekundy. Gra kończy się, gdy padnie cały oddział.
- Liczba i wytrzymałość skrzatów rosną z liczbą graczy. Pomocnik z bunkra jest jeden na oddział.
- Działa bez własnego serwera: przeglądarki łączą się bezpośrednio (WebRTC przez PeerJS, darmowy publiczny serwer do zestawienia połączenia). Gra zakładającego liczy cały świat, więc gdy on wyjdzie, gra kończy się dla wszystkich. W rzadkich sieciach (niektóre komórkowe lub firmowe) połączenie może się nie udać.
- Przeglądarka i aplikacja Windows mogą grać razem.

## Interfejs gry

- Menu główne i ekran startowy mają autorską oprawę zimowo-świąteczną. Ekran wyboru ekwipunku pozostawia żywy podgląd modelu 3D.
- Lokalne ikony wszystkich broni, pasywów, zdolności ultimate i specjalizacji pojawiają się w kartach, ekwipunku i skrzyniach. Kolor oraz opis wskazują rzadkość ulepszeń, a segmenty pokazują postęp poziomów przedmiotu.
- Odliczanie 3 → 2 → 1 przed każdą rozgrywką nie zużywa czasu rozgrywki. W multiplayerze steruje nim host (protokół pokojów v6; wszyscy gracze muszą mieć aktualną wersję).
- Zmiany wizualne nie zmieniają tabeli rekordów. Bazowa ekonomia to balans v3; ewolucje stanowią dodatkową warstwę rozwoju.

## Ewolucje broni

Broń na poziomie **5** oraz dopasowane wyposażenie na poziomie **3** automatycznie odblokowują umiejętność tej broni. Liczą się poziomy, nie rzadkość. Ewolucje działają od razu po podniesieniu poziomu z karty lub skrzyni. Nie zajmują slotu i nie wymagają dodatkowego losowania. Karty pokazują składniki i wynik; gwiazdka na broni oznacza aktywną ewolucję. Wybieraj wyposażenie świadomie — jeśli zajmiesz wszystkie wolne sloty, nie dobierzesz brakującego składnika.

| Broń | Wyposażenie | Ewolucja |
|---|---|---|
| Kar98k | Oko strzelca | Łowca elit — +35% obrażeń pocisków do elit i bossów |
| MP40 | Buty z kolcami | Szturm w ruchu — −20% odstępu między strzałami w ruchu |
| StG 44 | Szybkie przeładowanie | Ogień przełamujący — ostatni strzał serii przebija 3 cele i zadaje +20% obrażeń |
| MG42 | Hełm z podszewką | Ogień zaporowy — trafienia spowalniają o 60% na 0,45 s (poza bossami i Krampusem) |
| Granaty | Zapalające pociski | Granaty zapalające — 24% obrażeń granatu w ciągu 2 s, podpalenia nie kumulują się |
| Panzerschreck | Amunicja świąteczna | Fala uderzeniowa — +40% odrzutu i 0,4 s ogłuszenia (poza bossami i Krampusem) |
| Bagnet | Racja żywnościowa | Walka o przetrwanie — cięcie z zabójstwem leczy 2 HP, maks. raz na sekundę |
| Miny | Lżejszy plecak | Pole pułapek — uzbrojenie 0,25 s, zasięg wykrycia 1,2 m |
| Snajperka | Rykoszet | Strzał poszukujący — jeden zwrot do kolejnego priorytetowego celu w 8 m, dalsze obrażenia 65% |
| Miotacz ognia | Grzaniec | Ciepło frontu — +0,8 HP/s podczas trafiania wrogów |

W trybie wieloosobowym efekty wylicza host z poziomów przedmiotów. Evo nie są przesyłane jako osobne, modyfikowalne przez klienta zdolności.

## Wydarzenia na froncie i minibossowie

Od ok. 34–40 s gry losowo pojawiają się opcjonalne wydarzenia. Ich timer działa tylko w czasie rozgrywki. Nie powtarzają się bezpośrednio, nie opóźniają głównego bossa i nie nakładają się na minibossów. Na czas aktywnego wydarzenia napływ zwykłych wrogów spada o 3%, a podczas minibossa o 10%, żeby dodatkowy cel nie stał się nadmiarem presji ani nie pompował XP. Złote znaczniki wskazują cele na minimapie i w świecie gry; niebieskie kręgi ostrzegają o lodowych atakach.

| Wydarzenie | Cel | Nagroda solo |
|---|---|---|
| Zrzut zaopatrzenia | 6 s kontroli strefy w czasie 30 s; postęp poza strefą powoli zanika | 8 XP, 90 pkt, 22 HP i co najmniej 8 s przyspieszenia dla żywych żołnierzy |
| Zaginione pierniki | Odwiedź 3 różne oznaczone zapasy w 34 s | 3 XP za każdy zapas i 3 XP za komplet, 110 pkt |
| Zamieć lodowa | Przeżyj 18 s, omijając zapowiedziane niebieskie kręgi; można także przeskoczyć atak | 7 XP, 80 pkt |

Pierwszy miniboss może pojawić się od ok. 76–81 s, od poziomu 7 (lub po pierwszym zwycięstwie nad bossem), o ile nie ma wydarzenia i pozostaje wystarczająco dużo czasu do głównego bossa. W pierwszej trudności ma 72% standardowego HP. Kolejne pojawiają się z losowym odstępem. **Lodowy Strażnik** przygotowuje widoczną falę lodu w promieniu 4,1 m, a **Marszałek Orzechów** po zamachu wyrzuca wachlarz pocisków z orzechami. Mają osobne modele, znacznik, pasek życia i 30 s na pokonanie. Uciekają bez nagrody. Pokonanie daje XP, punkty i zwykłą skrzynię z dokładnie jednym ulepszeniem (jeśli wszystkie 4 sloty skrzyń są zajęte, zamiast nowej skrzyni wypada dodatkowe 10 XP). Nie zwiększają poziomu trudności ani nie przesuwają zegara głównych bossów.

Ukończenie celu lub pokonanie minibossa przyciąga pierniki pozostawione w promieniu 18 m wokół żywych żołnierzy; każdy znaleziony zapas przyciąga je z 8 m. Nie tworzy to dodatkowych pierników. Wspólne cele liczą obecność dowolnego żywego żołnierza, nie sumują czasu wielu graczy. Nagrody XP skalują się z liczbą graczy, a życie minibossów skalowane jest jak u bossów. Zawieszenie gry na awansie zatrzymuje wszystkie zegary. Podczas imprezy DJ-a nie zaczynają się nowe wyzwania i znikają lodowe ostrzeżenia, ale czas aktywnego wydarzenia nadal biegnie. Jeśli główny boss mimo to nadejdzie przed zakończeniem wyzwania, kończy się ono bez nagrody.

## Zawartość

- **Wygląd postaci:** 5 nakryć głowy (Stahlhelm, Feldmütze, Feldmütze M43, Schirmmütze, Pelzmütze) i 4 mundury (płaszcz, Feldbluse, kombinezon zimowy, mundur tropikalny). Bez insygniów.
- **Bronie** (wybierane przy awansach, max 4): Kar98k, MP40, StG 44, MG42 (strzela tylko gdy stoisz), granaty (+1 granat na 3. i 5. poziomie), Panzerschreck (rakieta), miotacz ognia, bagnet (cięcie dookoła z odrzutem), miny (zostawiane za sobą), snajperka (czerwony pocisk przez całą mapę w skrzaty specjalne: zielarz, mroźny, kamikaze, z prezentami, Krampus).
- **Wyposażenie** (max 5): amunicja, przeładowanie, buty, płaszcz, magnes na pierniki, grzaniec, hełm z podszewką, zapalające pociski, rykoszet, oko strzelca (krytyki), racja żywnościowa (leczenie za zabójstwa), lżejszy plecak (szybszy ślizg, podwójny skok), szczęściarz.
- **Ultimate:** gdy dwie umiejętności (bronie lub wyposażenie) osiągną swój maksymalny poziom, wybierasz jedno: Nalot Stukasów, Okop, Flara albo Gwizdek sierżanta. Odpalasz klawiszem **Q** albo przyciskiem ULT.
- **Specjalizacje oddziałowe** (tylko multi, wybierane w lobby): Sanitariusz (szybsze podnoszenie, leczenie kolegów obok), Radiooperator (+12% szybkostrzelności przy koledze), Inżynier (osłona: on i koledzy do 5 m od niego dostają o 13% mniej obrażeń).
- **Znajdźki:** pierniki (doświadczenie), kubek grzańca (leczenie), Panzerschokolade (+23% ruchu i +28% szybkostrzelności przez 16 s).
- **Przeciwnicy:** skrzat, szybki zielony skrzat, bałwan, skrzat z prezentami (rzuca bombami), skrzat-kamikaze, Król Skrzatów (pierwszy po 2 min, kolejne 105 s po pokonaniu). Co piąty boss to Święty Mikołaj, który rzuca wielkimi prezentami. Rzadko: mroźny skrzat (po naładowaniu niebieskiego koła zamraża graczy w zasięgu na 1 s; skok go unika) i zielarz z latarnią (trzyma dystans i co 3 s leczy skrzaty wokół o 16%, bossów o 1,8%).
- **Krampus** (tylko w grze wieloosobowej, rzadko): wychodzi z lasu, porywa jednego gracza do kosza i porzuca go daleko od oddziału. Zestrzelcie go, zanim ucieknie, a porwany wróci od razu.
- **Trudność:** fale naprzemiennie przyspieszają i zwalniają; zdrowie, obrażenia i szybkość rosną z czasem i pokonanymi bossami. Od trudności 3 pojawiają się elitarne skrzaty (większe, 2,6× HP).
- **Bunkier i pomocnik:** po pokonaniu 2 bossów możesz w bunkrze zwerbować jednego pomocnika (Strzelec, Szturmowiec, Kaemista albo Grenadier). Po śmierci pomocnika zastępstwo jest dostępne po 75 s.
- **Choinki** są przeszkodami.
- **Muzyka:** marsz „Erika” w wersji z dzwonkami (nagranie własne, FL Studio). Głośność muzyki i efektów ustawiasz na ekranie startowym albo w grze pod przyciskiem ♪.

## Uruchomienie lokalnie

Gra wczytuje model z pliku, więc trzeba ją otworzyć przez serwer, a nie dwuklikiem:

```bash
python -m http.server 8000
```

Potem wejdź na http://localhost:8000

## Diagnostyka i testy

- Wymagana aktualna przeglądarka z obsługą WebGL oraz włączoną akceleracją sprzętową.
- W ustawieniach startowych można zmienić jakość grafiki; tryb automatyczny dobiera rozdzielczość i liczbę efektów do urządzenia.
- Pokoje używają protokołu v2: wszyscy gracze muszą mieć aktualną wersję gry (odświeżenie strony lub aktualizacja aplikacji).
- Kod gry: `index.html` (interfejs), `style.css`, `src/game.mjs` (silnik i sieć), `src/config.mjs` (parametry rozgrywki), `src/core.mjs` (logika testowalna), `src/i18n.mjs` (tłumaczenia). Grafiki i audio pozostają w `assets/`.

Testy regresji (Node.js 20+, bez instalowania zależności):

```bash
node --test tests/*.test.mjs
```

## Publikacja na GitHub Pages

Settings → Pages → Source: **Deploy from a branch** → Branch: `main`, folder `/ (root)` → Save. Po minucie gra jest pod adresem `https://pepula-gsb.github.io/winter-soldier/`.

Własną domenę podpinasz w tym samym miejscu (pole **Custom domain**), a u rejestratora dodajesz rekordy DNS wskazujące na GitHub Pages.

## Aplikacja na Windows (pełny ekran, automatyczne aktualizacje)

W folderze `desktop/` jest aplikacja (Electron), która odpala grę na pełnym ekranie i działa offline.

- **Pobranie:** zakładka **Releases** w repo → najnowszy plik `WinterSoldier-Setup-….exe` → uruchom. Instaluje się bez pytań i tworzy skrót „Winter Soldier” na pulpicie.
- **Aktualizacje:** po każdym pushu na `main` GitHub Actions sam buduje nową wersję (`1.0.<numer builda>`) i wrzuca ją do Releases. Aplikacja przy starcie (i co 30 minut) sprawdza nową wersję, pobiera ją w tle i instaluje przy zamknięciu albo od razu po kliknięciu „Uruchom ponownie” na ekranie startowym.
- **Sterowanie okna:** F11 przełącza pełny ekran i okno. Przycisk „Wyjdź z gry” jest na ekranie startowym, w pauzie i po śmierci.
- **Windows SmartScreen:** instalator nie jest podpisany certyfikatem, więc przy pierwszym uruchomieniu Windows może pokazać ostrzeżenie. Kliknij „Więcej informacji” → „Uruchom mimo to”.
- **Aktualizacje wymagają publicznego repo.** Przy prywatnym repo aplikacja nie zobaczy nowych wersji.

Uruchomienie ze źródeł (wymaga Node.js 20+):

```bash
cd desktop
npm install
npm start          # gra w oknie Electron
npm run dist       # instalator w desktop/dist/
```

## Struktura

```
index.html            struktura interfejsu i importy (Three.js z CDN jsDelivr)
style.css             wygląd interfejsu
src/                  moduły silnika, konfiguracja, tłumaczenia i logika
tests/                testy regresji
assets/soldier.glb    model żołnierza; czapki to węzły hat_*, mundury uni_*
assets/postacie.png   podgląd wariantów
tools/build_soldier.py  generator modelu (Python + numpy): python tools/build_soldier.py assets/soldier.glb
tools/render_parts.py   podgląd wariantów (matplotlib)
desktop/              aplikacja Windows (Electron + electron-updater)
.github/workflows/    automatyczna budowa i publikacja instalatora
```

Model jest low-poly z płaskim cieniowaniem, Y w górę, przód w stronę +Z, więc nadaje się też do Godota.

## Licencja i podpisywanie

Kod jest na licencji [MIT](LICENSE).

Zasoby osób trzecich:

- Kula disco: „[Free Realistic Disco Ball](https://sketchfab.com/3d-models/free-realistic-disco-ball-f59e18c05c99406086dc1bffff07bafc)” autorstwa [zoozi (zozo.surreal)](https://sketchfab.com/zoozi), licencja [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/). Zmiany: usunięta wewnętrzna sfera, uproszczona i przeskalowana na potrzeby gry (`assets/models/disco_ball.glb`).

**Code signing policy:** zasady podpisywania instalatora i polityka prywatności są w pliku [CODE_SIGNING_POLICY.md](CODE_SIGNING_POLICY.md). Free code signing provided by [SignPath.io](https://about.signpath.io), certificate by [SignPath Foundation](https://signpath.org).
