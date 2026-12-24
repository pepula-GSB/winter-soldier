# Balans rozgrywki v3

Porównanie z wersją `906a6a68f483307997052522806050c24cb393d0`. Zmiany dotyczą ekonomii pojedynczego podejścia (XP, poziomów, łupów, broni, wyposażenia, fal, bossów, pomocy i skali oddziału). Nie wprowadzają płatności, metawaluty ani nowych typów ataków.

## Założenia i wyniki

```sh
node tools/balance_sim.mjs --runs 64 --out tools/balance_results.json
node tools/balance_playtest.mjs 240
node --test tests/*.test.mjs
```

Monte Carlo: 64 ziarna × 3 starty × 3 rozmiary drużyny × 3 profile umiejętności × 2 wersje = 3456 podejść po maksymalnie 12 min. Wspólny model obrażeń, zagęszczenia, zbierania łupów, wyborów i unikania (krok 1 s); nie jest dokładnym odtworzeniem przestrzennych kolizji, odrodzeń, losowania nagród ani ludzkich błędów. Porównanie służy wykrywaniu różnic w krzywych progresji; szacunkowe przeżycie nie jest wskaźnikiem rzeczywistych graczy. Pełne wyniki w `tools/balance_results.json`.

| Mediana | Przed | Po |
|---|---:|---:|
| Pierwszy poziom (s) | 10 | 13 |
| Poziom po 120 s | 12 | 11 |
| Poziom po 480 s | 66 | 39 |
| Odblokowanie ultimate (s) | 181 | 133 |
| Pierwszy boss – czas walki (s) | 20 | 16 |
| Szczyt żywych w modelu | 536,7 | 57,9 |
| Poziom po 480 s – solo / 3 / 5 | 51 / 66 / 76 | 38 / 39 / 39 |

Model przecenia przeżywalność: 98,1% scenariuszy v3 dotrwało do 12 min, a rzeczywisty silnik z botem wykazał śmierć mimo podobnego tempa XP. Dlatego nie należy interpretować modelu jako prognozy szans przeżycia. Większe drużyny nadal mają przewagę w przeżywalności i odblokowaniu ultimate; założeniem było wyrównanie wspólnej progresji, bez eliminowania korzyści ze współpracy.

Realny silnik przy 60 aktualizacjach/s, z wyłączonym renderingiem, dźwiękiem i kolizjami z drzewami, ziarno 103, bot sterujący ruchem i wyborem kart, bez nieśmiertelności:

| Start | Przeżyty czas | Awans pierwszy | Pierwszy boss | Poziom | Maks. en |
|---|---:|---:|---:|---:|---:|
| Kar98k | 219 s (śmierć) | 11 s | 18 s | 19 | 37 |
| MP40 | 240 s (limit) | 11 s | 17 s | 22 | 45 |
| StG 44 | 240 s (limit) | 11 s | 15 s | 22 | 38 |

Trzy przebiegi nie wystarczają do porównania skuteczności startów: są kontrolą działania rzeczywistych mechanik. Test obciążeniowy 8 min używa sztucznej nieśmiertelności, aby przejść późniejsze ścieżki bez przedwczesnego końca.

## Nowe reguły

- XP: pierwsza potrzeba 7; kolejne poziomy kwadratowe, skalowanie wspólnego XP o 25% na dodatkowego gracza. XP z przeciwników specjalnych odpowiada ich trudności, bonus za combo ograniczony do 18%. Nadmiar pierników łączy się lokalnie i nie znika.
- Fale mają cykliczne okresy spokojniejsze i szturmu. Po czwartej minucie presja przyspiesza. Skalowanie statystyk jest liniowe; stare wykładnicze mnożniki nakładały się na niekontrolowany wzrost spawnu.
- Wszystkie 10 broni i 13 pasywów są przeglądnięte. Kar – przebicie, MP40 – krótki dystans, StG 44 – uniwersalny ogień seriami. Ograniczony bardzo wysoki potencjał późnych obszarowych broni oraz kumulacji bonusów rzadkości.
- Karty gwarantują ofertę już posiadanego, rozwijalnego przedmiotu oraz szansę na nową broń, jeśli jest miejsce. Ultimate po dwóch maksymalnie rozwiniętych przedmiotach, także takich z limitem 3/4.
- Boss gwarantuje skrzynię; złota daje 3 ulepszenia, zwykła 1–3. Skrzynia nie narzuca nowej broni ani pasywu. Gdy nie ma czego rozwijać, daje +35 HP i 75 punktów.
- Umiarkowane leczenie i wzmocnienia; pomocnik po dwóch bossach, wymiana po 75 s od śmierci. Wspólne aury ról nie kumulują się.
- Oddzielna tabela rekordów v3 (poprzedni zapis zostaje na urządzeniu) i protokół pokojów v3. Wszyscy gracze muszą odświeżyć grę.

## Kolejny etap

Testy na telefonie i w prawdziwych pokojach 2–5 osób, pomiar śmierci (czas/przyczyna), faktycznego wyboru kart oraz wydajności WebGL. Sprawdzić szczególnie, czy późna faza nie staje się za łatwa przy optymalnym buildzie, oraz czy pierwszy boss pozostaje osiągalny dla początkujących.
