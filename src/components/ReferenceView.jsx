import { useMemo, useState } from 'react'

/**
 * Tra nhanh — 3 bảng tra cứu: niên biểu, các kỳ đại hội,
 * hội nghị / chỉ thị / khẩu hiệu. Có ô tìm kiếm lọc dòng.
 */
export default function ReferenceView({ reference, onExit }) {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()

  const filtered = useMemo(
    () =>
      reference.map((table) => {
        const [head, ...body] = table.rows
        const rows = q
          ? body.filter((r) => r.join(' ').toLowerCase().includes(q))
          : body
        return { title: table.title, head, rows, total: body.length }
      }),
    [reference, q],
  )

  return (
    <div className="page">
      <button className="btn btn-ghost" onClick={onExit}>
        ← Về trang chủ
      </button>
      <header className="page-head">
        <p className="eyebrow">✦ Tra cứu ✦</p>
        <h1>Bảng tra nhanh</h1>
        <p className="lede">
          Niên biểu mốc quan trọng, các kỳ đại hội Đảng, hội nghị – chỉ thị – khẩu hiệu
        </p>
      </header>

      <input
        className="ref-search"
        type="search"
        placeholder="Tìm mốc, sự kiện, khẩu hiệu… ví dụ: Điện Biên Phủ, Đại hội VI, 1945"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {filtered.map((table) => (
        <section className="ref-card" key={table.title}>
          <h2>{table.title}</h2>
          {q && (
            <p className="ref-count">
              {table.rows.length} / {table.total} dòng khớp
            </p>
          )}
          {table.rows.length === 0 ? (
            <p className="ref-empty">Không có dòng nào khớp trong bảng này.</p>
          ) : (
            <div className="ref-table-wrap">
              <table className="ref-table">
                <thead>
                  <tr>
                    {table.head.map((h, i) => (
                      <th key={i}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.map((r, i) => (
                    <tr key={i}>
                      {r.map((c, j) => (
                        <td key={j}>{c}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ))}
    </div>
  )
}
