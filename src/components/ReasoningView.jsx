import { useState } from 'react'
import Quiz from './Quiz.jsx'

/**
 * Suy luận bổ sung — 51 câu (3 câu mỗi bài), mỗi câu kèm giải thích.
 * Chọn làm cả 51 câu hoặc theo từng bài.
 */
export default function ReasoningView({ reasoning, onExit, onProgress }) {
  const [pick, setPick] = useState(null) // null = màn hình chọn; 'all' | lessonId

  if (pick !== null) {
    const chosen =
      pick === 'all' ? reasoning : reasoning.filter((l) => l.id === pick)
    const questions = chosen.flatMap((l) =>
      l.questions.map((q) => ({ ...q, lessonId: l.id, qid: `R${l.id}Q${q.n}` })),
    )
    return (
      <Quiz
        key={`reasoning-${pick}`}
        questions={questions}
        title={
          pick === 'all'
            ? 'Suy luận bổ sung — 51 câu'
            : `Suy luận bổ sung — Bài ${pick}`
        }
        subtitle="Vì sao, ý nghĩa, so sánh, nhận định — trả lời xong có giải thích"
        onExit={() => setPick(null)}
        onProgress={onProgress}
      />
    )
  }

  return (
    <div className="page">
      <button className="btn btn-ghost" onClick={onExit}>
        ← Về trang chủ
      </button>
      <header className="page-head">
        <p className="eyebrow">✦ Phần bổ sung ✦</p>
        <h1>Suy luận bổ sung — 51 câu</h1>
        <p className="lede">
          3 câu suy luận cho mỗi bài, bám Nhớ nhanh của slide, kèm giải thích từng câu
        </p>
      </header>

      <button className="btn btn-primary btn-big btn-block" onClick={() => setPick('all')}>
        Làm cả 51 câu ✦
      </button>

      <section className="setup-card">
        <h2>Hoặc làm theo từng bài</h2>
        <div className="pick-grid">
          {reasoning.map((l) => (
            <button key={l.id} className="pick-card" onClick={() => setPick(l.id)}>
              <span className="pick-check">✦</span>
              <span className="pick-body">
                <span className="pick-no">Bài {l.id}</span>
                <span className="pick-title">{l.title}</span>
                <span className="pick-count">3 câu suy luận</span>
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
