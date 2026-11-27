# Pokédex

Interaktywna przeglądarka Pokémonów zbudowana w **React 18** i **Vite 5**, korzystająca z publicznego [PokéAPI](https://pokeapi.co). Aplikacja pokazuje wszystkie 1025 Pokémonów w siatce kart, pozwala je wyszukiwać, filtrować po typie i sortować, a po kliknięciu w kartę otwiera szczegóły: wzrost, wagę, słabości, umiejętności i statystyki bazowe. Cały interfejs jest po polsku, a oprawa graficzna nawiązuje do klasycznego urządzenia z anime (czerwona obudowa, zielona „soczewka", pikselowy nagłówek).

---

## Spis treści

1. [Funkcje](#funkcje)
2. [Stos technologiczny](#stos-technologiczny)
3. [Szybki start](#szybki-start)
4. [Dostępne skrypty](#dostępne-skrypty)
5. [Struktura projektu](#struktura-projektu)
6. [Jak to działa](#jak-to-działa)
7. [Źródła danych i zewnętrzne zasoby](#źródła-danych-i-zewnętrzne-zasoby)
8. [Style i interfejs](#style-i-interfejs)
9. [Dostępność](#dostępność)
10. [Konfiguracja i dostosowywanie](#konfiguracja-i-dostosowywanie)
11. [Budowanie i wdrażanie](#budowanie-i-wdrażanie)
12. [Znane ograniczenia](#znane-ograniczenia)

---

## Funkcje

### Lista Pokémonów

- Siatka kart z oficjalnym artworkiem, numerem w Pokédeksie (np. `#0025`), nazwą i kolorowymi odznakami typów.
- Paginacja po **20 Pokémonów na stronę** z przyciskami „poprzednia / następna" i licznikiem `strona / liczba stron`.
- Obrazki ładowane leniwie (`loading="lazy"`), więc przeglądarka pobiera tylko te karty, które są w pobliżu widocznego obszaru.
- Responsywna siatka (`repeat(auto-fill, minmax(165px, 1fr))`), która sama dopasowuje liczbę kolumn do szerokości ekranu.

### Wyszukiwanie, filtrowanie i sortowanie

- **Wyszukiwarka** działa po nazwie (fragment nazwy, wielkość liter nie ma znaczenia) oraz po numerze. Numer można wpisać na kilka sposobów: `25`, `0025` albo `#25`.
- **Filtr typu** z listą wszystkich 18 typów, z polskimi nazwami (Ognisty, Wodny, Trawiasty…). Pokémon z dwoma typami pojawia się przy każdym z nich.
- **Sortowanie** po numerze (domyślnie) lub alfabetycznie po nazwie.
- Zmiana któregokolwiek z filtrów automatycznie wraca na stronę 1.
- Komunikaty dla stanów pośrednich: ładowanie, błąd pobierania i brak wyników.

### Okno szczegółów (modal)

Po kliknięciu karty otwiera się okno z:

- dużym artworkiem, numerem, nazwą i typami,
- **wzrostem** (w metrach) i **wagą** (w kilogramach),
- **słabościami** wraz z mnożnikiem obrażeń (×2 lub ×4) obliczonym dla pełnej kombinacji typów,
- **umiejętnościami** (lista nazw),
- **statystykami bazowymi** (HP, Atak, Obrona, Sp. atak, Sp. obrona, Szybkość) z paskami postępu.

Okno zamyka się przyciskiem ✕, kliknięciem w tło albo klawiszem `Esc`.

---

## Stos technologiczny

| Obszar                   | Technologia                                                      |
| ------------------------ | ---------------------------------------------------------------- |
| Biblioteka UI            | React `^18.3.1` (hooki: `useState`, `useEffect`, `useMemo`)      |
| Bundler / serwer dev     | Vite `^5.4.0`                                                    |
| Integracja Reacta z Vite | `@vitejs/plugin-react` `^4.3.1`                                  |
| Dane                     | PokéAPI (REST, JSON)                                             |
| Obrazy                   | Repozytorium `PokeAPI/sprites` (oficjalne artworki)              |
| Style                    | Czysty CSS ze zmiennymi (`:root`), bez frameworka CSS            |
| Czcionki                 | Google Fonts: **DM Sans** (tekst) i **Pixelify Sans** (nagłówki) |

Projekt nie ma żadnych dodatkowych zależności runtime poza Reactem. Nie używa routera, menedżera stanu ani biblioteki do zapytań HTTP: wystarcza `fetch` i hooki.

---

## Szybki start

### Wymagania

- **Node.js** w wersji obsługiwanej przez Vite 5 (18 lub nowszej) oraz **npm**.
- **Połączenie z internetem**: dane, obrazki i czcionki są pobierane z zewnętrznych serwerów.

### Instalacja i uruchomienie

```bash
# 1. Wejdź do katalogu projektu
cd pokedex

# 2. Zainstaluj zależności
npm install

# 3. Uruchom serwer deweloperski
npm run dev
```

Vite wypisze w terminalu adres (domyślnie `http://localhost:5173`). Po otwarciu go w przeglądarce aplikacja pobierze indeks Pokémonów i wyświetli pierwszą stronę.

> **Uwaga:** katalog `node_modules` nie powinien trafiać do repozytorium ani do archiwów z kodem. Instaluje się go poleceniem `npm install`. Jeśli archiwum projektu zawiera `node_modules` ze środowiska Windows (np. binarki `esbuild.exe` i `rollup.win32-x64-*`), na innym systemie usuń ten katalog i zainstaluj zależności od nowa.

---

## Dostępne skrypty

| Polecenie         | Opis                                                                             |
| ----------------- | -------------------------------------------------------------------------------- |
| `npm run dev`     | Uruchamia serwer deweloperski Vite z odświeżaniem na żywo (HMR).                 |
| `npm run build`   | Tworzy zoptymalizowaną wersję produkcyjną w katalogu `dist/`.                    |
| `npm run preview` | Lokalnie serwuje zbudowaną wersję z `dist/`, żeby sprawdzić ją przed wdrożeniem. |

---

## Struktura projektu

```
pokedex/
├── index.html          # Szablon strony: <div id="root">, czcionki, favicon
├── package.json        # Zależności i skrypty npm
├── vite.config.js      # Konfiguracja Vite (plugin React)
├── public/
│   └── favicon.png     # Ikona strony, serwowana z katalogu głównego
└── src/
    ├── main.jsx        # Punkt wejścia: montuje <App /> w #root, importuje style
    ├── App.jsx         # Główny komponent i komponenty pomocnicze (TypeBadge, Card, Modal)
    ├── api.js          # Komunikacja z PokéAPI, cache indeksu, obliczanie słabości
    ├── pl.js           # Polskie nazwy typów i statystyk, kolory typów
    └── styles.css      # Wszystkie style aplikacji
```

### Rola poszczególnych plików

- **`src/main.jsx`**: tworzy korzeń Reacta (`createRoot`), renderuje `<App />` i ładuje `styles.css`.
- **`src/App.jsx`**: zawiera cały interfejs.
  - `TypeBadge`: kolorowa odznaka typu z polską nazwą.
  - `Card`: pojedyncza karta na liście (przycisk z artworkiem, numerem, nazwą i typami).
  - `Modal`: okno szczegółów; samo pobiera dane wybranego Pokémona i obsługuje klawisz `Esc`.
  - `App`: stan aplikacji (wyszukiwanie, sortowanie, typ, strona, wybrany Pokémon), filtrowanie i paginacja.
- **`src/api.js`**: stałe (`TYPES`, `MAX_ID`), funkcje pomocnicze (`artwork`, `prettify`), pobieranie indeksu (`loadIndex`), pobieranie szczegółów (`getPokemon`) i wyliczanie słabości (`weaknesses`).
- **`src/pl.js`**: słowniki `TYPE_PL`, `TYPE_COLOR` i `STAT_PL`.
- **`src/styles.css`**: zmienne kolorów, układ nagłówka, panelu, siatki, paginacji i modala oraz reguły responsywne.

---

## Jak to działa

### 1. Ładowanie indeksu (jedno zbiorcze pobranie)

Zamiast pobierać dane każdego Pokémona osobno, aplikacja przy starcie wykonuje **19 równoległych zapytań** (`Promise.all`):

- 1 zapytanie o listę: `GET /pokemon?limit=1025`,
- 18 zapytań o typy: `GET /type/{nazwa}` dla każdego z 18 typów.

Z odpowiedzi o typach budowane są dwie struktury:

- `typesById`: mapa `id → [typ1, typ2]`. Kolejność typów jest odtwarzana z pola `slot` (slot 1 to typ podstawowy, slot 2 to drugi typ), dzięki czemu odznaki zawsze wyświetlają się w oficjalnej kolejności.
- `relations`: mapa `typ → damage_relations` (podwójne, połowiczne i zerowe obrażenia otrzymywane i zadawane).

Wynik to lista `pokemon` (`id`, `name`, `types`) dla wszystkich Pokémonów oraz `relations`. Dzięki temu **lista, wyszukiwanie, filtr typu i sortowanie działają w pełni po stronie klienta**, bez dodatkowych zapytań. Indeks jest buforowany w zmiennej modułu (`indexPromise ??= …`), więc nawet wielokrotne wywołanie `loadIndex()` wykona zapytania tylko raz.

### 2. Zakres Pokémonów

Stała `MAX_ID = 1025` ogranicza listę do Pokémonów, które mają oficjalny artwork i numer w Pokédeksie narodowym. Pomijane są formy alternatywne (np. mega ewolucje czy formy regionalne występujące w API jako osobne wpisy o wysokich identyfikatorach). Numer Pokémona jest wyciągany z końcówki adresu URL zasobu.

### 3. Filtrowanie, sortowanie i paginacja

Odbywają się w `useMemo`, który przelicza listę tylko wtedy, gdy zmieni się indeks, fraza, sortowanie lub typ:

1. fraza jest przycinana, zamieniana na małe litery i pozbawiana wiodącego `#`,
2. Pokémon przechodzi filtr, jeśli pasuje do typu (lub typ nie jest wybrany) **oraz** jego nazwa zawiera frazę albo numer pasuje do frazy (z zerami wiodącymi lub bez),
3. przy sortowaniu po nazwie używane jest `localeCompare`; sortowanie po numerze odpowiada kolejności z API,
4. wynik jest dzielony na strony po 20 elementów, a bieżąca strona jest ograniczana do dostępnego zakresu.

### 4. Szczegóły Pokémona

Kliknięcie karty ustawia `selected`, a komponent `Modal` pobiera `GET /pokemon/{id}`. Z odpowiedzi wyświetlane są:

- `height` (w decymetrach) i `weight` (w hektogramach), przeliczane na metry i kilogramy przez dzielenie przez 10,
- `abilities`, z nazwami ładnie sformatowanymi (`prettify`),
- `stats`, z paskiem o szerokości `base_stat / 200`, ograniczoną do 100%.

Podczas pobierania modal pokazuje „Ładowanie…", a w razie błędu komunikat z prośbą o ponowną próbę. Artwork w modalu wczytuje się od razu, bo jego adres zależy tylko od numeru.

### 5. Obliczanie słabości

Funkcja `weaknesses(types, relations)` dla każdego z 18 typów atakujących wylicza łączny mnożnik obrażeń wobec obrońcy:

- typ atakujący z listy `double_damage_from` obrońcy: mnożnik × 2,
- z listy `half_damage_from`: × 0,5,
- z listy `no_damage_from`: × 0.

Mnożniki są mnożone przez siebie dla każdego typu obrońcy, więc dla Pokémona dwutypowego da się uzyskać × 4 (podwójna słabość) albo zniwelować słabość (× 1). Wyświetlane są tylko wyniki **większe niż 1**. Odporności i immunitety nie są pokazywane.

### 6. Formatowanie nazw

`prettify` zamienia slug z API (np. `mr-mime`, `special-attack`) na czytelną postać (`Mr Mime`) przez rozdzielenie po myślnikach i zamianę pierwszych liter na wielkie. Nazwy Pokémonów i umiejętności pozostają po angielsku, tak jak zwraca je API; po polsku są typy, statystyki i etykiety interfejsu.

---

## Źródła danych i zewnętrzne zasoby

| Zasób           | Adres                                                                   | Do czego służy                                                                  |
| --------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| PokéAPI         | `https://pokeapi.co/api/v2`                                             | Lista Pokémonów, typy, szczegóły (`/pokemon`, `/type/{nazwa}`, `/pokemon/{id}`) |
| PokeAPI sprites | `raw.githubusercontent.com/PokeAPI/sprites/…/official-artwork/{id}.png` | Oficjalne artworki                                                              |
| Google Fonts    | `fonts.googleapis.com`                                                  | DM Sans (400, 500, 700), Pixelify Sans (500, 700)                               |

PokéAPI jest darmowe i nie wymaga klucza, ale obowiązuje zasada uczciwego użycia. Projekt ogranicza liczbę zapytań (indeks pobierany raz, szczegóły tylko na żądanie).

---

## Style i interfejs

- **Paleta** zdefiniowana w zmiennych CSS: `--red` (obudowa), `--ink` (obrysy i tekst), `--paper` (tło paneli), `--sand`, `--mint` (tło artworków i „soczewka") oraz `--yellow` (akcenty).
- **Nagłówek** imituje górę urządzenia: zielona soczewka, czerwona i żółta kropka oraz pikselowy napis „Pokédex" z twardym cieniem.
- **Panel i karty** mają grube obrysy i przesunięte cienie bez rozmycia, co daje „komiksowy", retro wygląd. Karta unosi się lekko po najechaniu.
- **Odznaki typów** mają kolory zdefiniowane w `TYPE_COLOR` w `src/pl.js`.
- **Modal** ma układ dwukolumnowy (obraz + informacje); poniżej `720px` szerokości zmienia się na jedną kolumnę.
- Dla użytkowników z włączoną opcją ograniczenia animacji (`prefers-reduced-motion`) animacja karty jest wyłączona.

---

## Dostępność

- Karty są prawdziwymi elementami `<button>`, więc można je obsłużyć klawiaturą (`Tab`, `Enter`, `Spacja`).
- Widoczne obramowanie fokusu (`:focus-visible`) dla kart, przycisków paginacji i przycisku zamykania.
- Modal ma `role="dialog"` i `aria-modal="true"`, a przycisk zamknięcia ma etykietę `aria-label="Zamknij"`.
- Zamykanie modala klawiszem `Esc`.
- Dokument ma ustawiony język (`lang="pl"`), a obrazki kart mają tekst alternatywny z nazwą Pokémona.
- Docelowy rozmiar przycisku zamykania to 44 × 44 px, wygodny na urządzeniach dotykowych.

---

## Konfiguracja i dostosowywanie

| Co zmienić                      | Gdzie                           | Jak                                                  |
| ------------------------------- | ------------------------------- | ---------------------------------------------------- |
| Liczba Pokémonów na stronie     | `src/App.jsx`                   | Stała `PAGE_SIZE` (domyślnie `20`)                   |
| Zakres listy                    | `src/api.js`                    | Stała `MAX_ID` (domyślnie `1025`)                    |
| Polskie nazwy typów i statystyk | `src/pl.js`                     | Obiekty `TYPE_PL` i `STAT_PL`                        |
| Kolory typów                    | `src/pl.js`                     | Obiekt `TYPE_COLOR`                                  |
| Paleta aplikacji                | `src/styles.css`                | Zmienne w bloku `:root`                              |
| Czcionki                        | `index.html` i `src/styles.css` | Link do Google Fonts oraz `font-family`              |
| Favicon                         | `public/favicon.png`            | Podmień plik (nazwa musi zgadzać się z `index.html`) |
| Skala pasków statystyk          | `src/App.jsx`                   | Dzielnik `200` w obliczeniu szerokości paska         |

---

## Budowanie i wdrażanie

```bash
npm run build
```

Wynik trafia do katalogu `dist/`: to statyczna strona (HTML, JS, CSS), którą można umieścić na dowolnym hostingu statycznym (GitHub Pages, Netlify, Vercel, Cloudflare Pages, zwykły serwer HTTP).

Przed wdrożeniem warto sprawdzić efekt lokalnie:

```bash
npm run preview
```

Jeśli aplikacja ma działać w podkatalogu (np. `https://example.com/pokedex/`), ustaw w `vite.config.js` opcję `base`:

```js
export default defineConfig({
  base: "/pokedex/",
  plugins: [react()],
});
```

Ponieważ aplikacja nie ma własnego backendu ani routera, nie potrzeba żadnych specjalnych reguł przekierowań.

---

## Znane ograniczenia

- **Wymagany internet.** Bez dostępu do PokéAPI aplikacja pokaże komunikat o błędzie i nie wyświetli listy; nie ma trybu offline ani zapisu danych lokalnie.
- **Szczegóły nie są buforowane.** Każde otwarcie modala wykonuje nowe zapytanie o dany Pokémon (przeglądarka może zwrócić odpowiedź z własnego cache HTTP).
- **Nazwy Pokémonów i umiejętności są po angielsku**, bo takie zwraca API. Tłumaczone są typy, statystyki i etykiety interfejsu.
- **Etykiety paginacji są po angielsku** („← Previous page", „Next page →"), podczas gdy reszta interfejsu jest po polsku. To drobna niespójność, którą łatwo poprawić w `src/App.jsx` (np. na „← Poprzednia strona" i „Następna strona →").
- **Brak form alternatywnych** (mega ewolucje, formy regionalne, Gigantamax itp.): lista obejmuje tylko podstawowe formy z numerami 1–1025.
- **Słabości pokazują tylko mnożniki powyżej × 1.** Odporności i immunitety nie są wyświetlane.
- **Błąd pobierania indeksu wymaga odświeżenia strony.** Nie ma przycisku „spróbuj ponownie" dla listy (modal go nie potrzebuje, bo ponowne otwarcie wykonuje zapytanie od nowa).
- **Stała `MAX_ID` wymaga ręcznej aktualizacji**, gdy w kolejnych generacjach pojawią się nowe Pokémony.
