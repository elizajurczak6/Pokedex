import { useEffect, useMemo, useState } from 'react'
import { TYPES, artwork, getPokemon, loadIndex, prettify, weaknesses } from './api.js'
import { STAT_PL, TYPE_COLOR, TYPE_PL } from './pl.js'

const PAGE_SIZE = 20
const pad = (n) => String(n).padStart(4, '0')

function TypeBadge({ type }) {
  return (
    <span className="badge" style={{ background: TYPE_COLOR[type] }}>
      {TYPE_PL[type]}
    </span>
  )
}

function Card({ p, onOpen }) {
  return (
    <button className="card" onClick={() => onOpen(p.id)}>
      <div className="art">
        <img src={artwork(p.id)} alt={p.name} loading="lazy" />
      </div>
      <small className="num">#{pad(p.id)}</small>
      <strong className="name">{prettify(p.name)}</strong>
      <div className="badges">{p.types.map((t) => <TypeBadge key={t} type={t} />)}</div>
    </button>
  )
}

function Modal({ id, relations, onClose }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    setData(null)
    setError(false)
    getPokemon(id).then(setData).catch(() => setError(true))
  }, [id])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const types = data?.types.map((t) => t.type.name) ?? []

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="close" onClick={onClose} aria-label="Zamknij">✕</button>
        <div className="modal-art"><img src={artwork(id)} alt="" /></div>
        <div className="modal-info">
          {error && <p>Nie udało się pobrać danych. Spróbuj ponownie.</p>}
          {!data && !error && <p>Ładowanie…</p>}
          {data && (
            <>
              <span className="num">#{pad(data.id)}</span>
              <h2>{prettify(data.name)}</h2>
              <div className="badges">{types.map((t) => <TypeBadge key={t} type={t} />)}</div>

              <div className="boxes">
                <div className="box"><span>Wzrost</span><b>{(data.height / 10).toFixed(1)} m</b></div>
                <div className="box"><span>Waga</span><b>{(data.weight / 10).toFixed(1)} kg</b></div>
              </div>

              <h3>Słabości</h3>
              <div className="weak">
                {weaknesses(types, relations).map((w) => (
                  <span key={w.type} className="weak-item">
                    <TypeBadge type={w.type} /> ×{w.mult}
                  </span>
                ))}
              </div>

              <h3>Umiejętności</h3>
              <p>{data.abilities.map((a) => prettify(a.ability.name)).join(', ')}</p>

              <h3>Statystyki</h3>
              <div className="stats">
                {data.stats.map((s) => (
                  <div className="stat" key={s.stat.name}>
                    <span>{STAT_PL[s.stat.name]}</span>
                    <b>{s.base_stat}</b>
                    <div className="bar"><i style={{ width: `${Math.min(100, (s.base_stat / 200) * 100)}%` }} /></div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [index, setIndex] = useState(null)
  const [error, setError] = useState(false)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('num')
  const [type, setType] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    loadIndex().then(setIndex).catch(() => setError(true))
  }, [])

  const filtered = useMemo(() => {
    if (!index) return []
    const q = search.trim().toLowerCase().replace(/^#/, '')
    let list = index.pokemon.filter(
      (p) =>
        (!type || p.types.includes(type)) &&
        (!q || p.name.includes(q) || String(p.id).padStart(4, '0').includes(q) || String(p.id) === q)
    )
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    return list
  }, [index, search, sort, type])

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, pages)
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)

  const reset = (fn) => (e) => { fn(e.target.value); setPage(1) }

  return (
    <>
      <header className="top">
        <span className="lens" />
        <span className="dot red" />
        <span className="dot yellow" />
        <h1>Pokédex</h1>
      </header>

      <main className="panel">
        <div className="controls">
          <input value={search} onChange={reset(setSearch)} placeholder="Szukaj po nazwie lub numerze..." />
          <select value={sort} onChange={reset(setSort)}>
            <option value="num">Sortuj: numer</option>
            <option value="name">Sortuj: nazwa</option>
          </select>
          <select value={type} onChange={reset(setType)}>
            <option value="">Wszystkie typy</option>
            {TYPES.map((t) => <option key={t} value={t}>{TYPE_PL[t]}</option>)}
          </select>
        </div>

        {error && <p className="msg">Nie udało się pobrać listy Pokémonów. Odśwież stronę.</p>}
        {!index && !error && <p className="msg">Ładowanie Pokédexu…</p>}
        {index && visible.length === 0 && <p className="msg">Brak wyników. Zmień wyszukiwanie lub typ.</p>}

        <div className="grid">
          {visible.map((p) => <Card key={p.id} p={p} onOpen={setSelected} />)}
        </div>

        {index && (
          <nav className="pager">
            <button className="btn red" disabled={current === 1} onClick={() => setPage(current - 1)}>← Previous page</button>
            <span>{current} / {pages}</span>
            <button className="btn yellow" disabled={current === pages} onClick={() => setPage(current + 1)}>Next page →</button>
          </nav>
        )}
      </main>

      {selected && <Modal id={selected} relations={index.relations} onClose={() => setSelected(null)} />}
    </>
  )
}
