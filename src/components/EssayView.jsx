import { useState } from 'react'

export default function EssayView({ essay, essayTable, onExit }) {
  const [open, setOpen] = useState({})
  const toggle = (key) => setOpen((o) => ({ ...o, [key]: !o[key] }))

  return (
    <div className="page">
      <button className="btn btn-ghost" onClick={onExit}>
        ← Về trang chủ
      </button>

      <header className="page-head">
        <p className="eyebrow">✦ Phần II ✦</p>
        <h1>Tự luận — 13 câu</h1>
        <p className="lede">{essay.intro}</p>
      </header>

      {essayTable && essayTable.length > 1 && (
        <section className="ref-card">
          <h2>Bảng gợi ý cho câu hỏi mở</h2>
          <p className="ref-count">
            Giá trị — sự kiện, nhân vật minh họa (ý 1–2) — trải nghiệm của bản thân (ý 3)
          </p>
          <div className="ref-table-wrap">
            <table className="ref-table">
              <thead>
                <tr>
                  {essayTable[0].map((h, i) => (
                    <th key={i}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {essayTable.slice(1).map((r, i) => (
                  <tr key={i}>
                    {r.map((c, j) => (
                      <td key={j}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {essay.groups.map((g, gi) => (
        <section className="essay-group" key={gi}>
          <h2 className="essay-group-title">{g.name}</h2>
          {g.questions.map((q) => {
            const key = `${gi}-${q.n}`
            const isOpen = !!open[key]
            return (
              <article className="essay-q" key={q.n}>
                <button
                  className="essay-q-head"
                  onClick={() => toggle(key)}
                  aria-expanded={isOpen}
                >
                  <span className="essay-q-num">Câu {q.n}</span>
                  <span className="essay-q-text">{q.text}</span>
                  <span className="essay-q-caret">{isOpen ? '▴' : '▾'}</span>
                </button>
                {isOpen && (
                  <div className="essay-outline">
                    <p className="essay-outline-label">✦ Dàn ý</p>
                    <ul>
                      {q.outline.map((line, li) => (
                        <li key={li}>{line}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            )
          })}
        </section>
      ))}
    </div>
  )
}
