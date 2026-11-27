const API = "https://pokeapi.co/api/v2";
const MAX_ID = 1025; // Pokémony z oficjalnym artworkiem (bez form alternatywnych)

export const TYPES = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
];

export const artwork = (id) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

export const prettify = (slug) =>
  slug
    .split("-")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");

const getJson = (url) =>
  fetch(url).then((r) => {
    if (!r.ok) throw new Error(`Błąd ${r.status}`);
    return r.json();
  });

let indexPromise;

export function loadIndex() {
  indexPromise ??= (async () => {
    const [list, ...typeData] = await Promise.all([
      getJson(`${API}/pokemon?limit=${MAX_ID}`),
      ...TYPES.map((t) => getJson(`${API}/type/${t}`)),
    ]);
    const typesById = {};
    const relations = {};
    typeData.forEach((t) => {
      relations[t.name] = t.damage_relations;
      t.pokemon.forEach(({ slot, pokemon }) => {
        const id = Number(pokemon.url.split("/").filter(Boolean).pop());
        if (id <= MAX_ID) (typesById[id] ??= [])[slot - 1] = t.name;
      });
    });
    const pokemon = list.results.map((p) => {
      const id = Number(p.url.split("/").filter(Boolean).pop());
      return { id, name: p.name, types: (typesById[id] ?? []).filter(Boolean) };
    });
    return { pokemon, relations };
  })();
  return indexPromise;
}

export const getPokemon = (id) => getJson(`${API}/pokemon/${id}`);

// Słabości: mnożniki obrażeń
export function weaknesses(types, relations) {
  return TYPES.map((attacker) => {
    let mult = 1;
    types.forEach((def) => {
      const r = relations[def];
      if (r.double_damage_from.some((t) => t.name === attacker)) mult *= 2;
      if (r.half_damage_from.some((t) => t.name === attacker)) mult *= 0.5;
      if (r.no_damage_from.some((t) => t.name === attacker)) mult *= 0;
    });
    return { type: attacker, mult };
  }).filter((w) => w.mult > 1);
}
