# Front Zimowy (winter-soldier)

Przeglądarkowa gra w stylu survivor (Megabonk / Vampire Survivors) w 3D. Żołnierz w zimowym lesie odpiera hordy świątecznych skrzatów. Gra działa na komputerze i na telefonie, bez instalacji.

![Warianty postaci](assets/postacie.png)

## Jak grać

- **Ruch:** WASD lub strzałki · na telefonie lewy kciuk (joystick)
- **Skok:** Spacja · przycisk SKOK
- **Ślizg:** Shift · przycisk ŚLIZG
- **Bunkier:** E przy drzwiach · przycisk „Wejdź do bunkra”
- **Pauza:** P lub Esc
- Strzelanie jest automatyczne, w najbliższego skrzata.

Gra trwa, dopóki nie zginiesz. Liczą się punkty: za czas przeżycia i za zabitych przeciwników. Najlepsze wyniki zapisują się w przeglądarce.

## Zawartość

- **Wygląd postaci:** 5 nakryć głowy (Stahlhelm, Feldmütze, Feldmütze M43, Schirmmütze, Pelzmütze) i 4 mundury (płaszcz, Feldbluse, kombinezon zimowy, mundur tropikalny). Bez insygniów.
- **Bronie** (wybierane przy awansach, max 4): Kar98k, MP40, MG42 (strzela tylko gdy stoisz), granaty z okręgiem zasięgu i odrzutem, Panzerschreck (rakieta), miotacz ognia.
- **Wyposażenie** (max 4): amunicja, przeładowanie, buty, płaszcz, magnes na pierniki, grzaniec, hełm z podszewką.
- **Znajdźki:** pierniki (doświadczenie), kubek grzańca (leczenie), Panzerschokolade (+30% ruchu i +35% ataku przez 20 s).
- **Przeciwnicy:** skrzat, szybki zielony skrzat, bałwan, skrzat z prezentami (rzuca bombami), skrzat-kamikaze, Król Skrzatów (boss co 3 minuty).
- **Trudność:** każdy pokonany Król Skrzatów daje skrzatom +10% HP i obrażeń.
- **Bunkier i pomocnik:** po pokonaniu 3 Królów możesz w bunkrze zwerbować jednego pomocnika (Strzelec, Szturmowiec, Kaemista albo Grenadier).
- **Choinki** są przeszkodami.

## Uruchomienie lokalnie

Gra wczytuje model z pliku, więc trzeba ją otworzyć przez serwer, a nie dwuklikiem:

```bash
python -m http.server 8000
```

Potem wejdź na http://localhost:8000

## Publikacja na GitHub Pages

Settings → Pages → Source: **Deploy from a branch** → Branch: `main`, folder `/ (root)` → Save. Po minucie gra jest pod adresem `https://pepula-gsb.github.io/winter-soldier/`.

Własną domenę podpinasz w tym samym miejscu (pole **Custom domain**), a u rejestratora dodajesz rekordy DNS wskazujące na GitHub Pages.

## Struktura

```
index.html            cała gra (three.js z CDN jsDelivr)
assets/soldier.glb    model żołnierza; czapki to węzły hat_*, mundury uni_*
assets/postacie.png   podgląd wariantów
tools/build_soldier.py  generator modelu (Python + numpy): python tools/build_soldier.py assets/soldier.glb
tools/render_parts.py   podgląd wariantów (matplotlib)
```

Model jest low-poly z płaskim cieniowaniem, Y w górę, przód w stronę +Z, więc nadaje się też do Godota.
