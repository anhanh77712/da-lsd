import { useState } from 'react'
import { recordAnswer, qidOf } from '../lib/progress.js'
import Sparkles from './Sparkles.jsx'

function shuffleArr(a) {
  const x = [...a]
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[x[i], x[j]] = [x[j], x[i]]
  }
  return x
}

const sameSet = (a, b) => a.length === b.length && a.every((v) => b.includes(v))
const letters = (arr) => arr.join(', ')

export function scoreMessage(pct) {
  if (pct >= 90) return 'Xuất sắc như công chúa Ori vậy ✦'
  if (pct >= 70) return 'Giỏi lắm nè, cố thêm chút nữa là trọn vẹn'
  if (pct >= 50) return 'Được một nửa rồi, ôn lại Nhớ nhanh rồi làm lại nhé'
  return 'Đừng nản nè — đọc Nhớ nhanh rồi làm lại từ đầu nhé'
}

export default function Quiz({ questions, title, subtitle, remember, onExit, onProgress }) {
  const [roundQs, setRoundQs] = useState(questions)
  const [started, setStarted] = useState(false)
  const [mode, setMode] = useState('instant') // instant | end
  const [doShuffle, setDoShuffle] = useState(false)
  const [order, setOrder] = useState([])
  const [idx, setIdx] = useState(0)
  const [sel, setSel] = useState({}) // pos -> string[]
  const [checked, setChecked] = useState({}) // pos -> true (instant mode)
  const [submitted, setSubmitted] = useState(false)
  const [confirmSubmit, setConfirmSubmit] = useState(false)
  const [showNav, setShowNav] = useState(false)

  const total = roundQs.length
  const q = started && order.length ? roundQs[order[idx]] : null
  const posOf = (qi) => order.indexOf(qi)
  const isCorrectPos = (pos) => {
    const item = roundQs[order[pos]]
    return sameSet(sel[pos] || [], item.answer || [])
  }
  const answeredCount = Object.keys(checked).length
  const correctCount = order.filter((_, pos) => checked[pos] && isCorrectPos(pos)).length
  const allChecked = total > 0 && order.every((_, pos) => checked[pos])
  const wrongNow = order
    .map((qi, pos) => ({ qi, pos }))
    .filter(({ pos }) => checked[pos] && !isCorrectPos(pos))
    .map(({ qi }) => roundQs[qi])

  const start = () => {
    setOrder(
      doShuffle ? shuffleArr(roundQs.map((_, i) => i)) : roundQs.map((_, i) => i),
    )
    setIdx(0)
    setSel({})
    setChecked({})
    setSubmitted(false)
    setConfirmSubmit(false)
    setStarted(true)
  }

  const restart = (qs) => {
    setRoundQs(qs || questions)
    setStarted(false)
    setSel({})
    setChecked({})
    setSubmitted(false)
    setConfirmSubmit(false)
    setIdx(0)
    setShowNav(false)
  }

  const qid = (item) => item.qid || qidOf(item.lessonId, item.n)

  const chooseSingle = (letter) => {
    if (!q || (mode === 'instant' && checked[idx])) return
    setSel({ ...sel, [idx]: [letter] })
    if (mode === 'instant') {
      const ok = sameSet([letter], q.answer || [])
      setChecked({ ...checked, [idx]: true })
      recordAnswer(qid(q), ok)
      onProgress && onProgress()
    }
  }

  const toggleMulti = (letter) => {
    if (!q || (mode === 'instant' && checked[idx])) return
    const cur = sel[idx] || []
    const next = cur.includes(letter) ? cur.filter((x) => x !== letter) : [...cur, letter]
    setSel({ ...sel, [idx]: next })
  }

  const checkMulti = () => {
    if (!q || checked[idx] || !(sel[idx] || []).length) return
    const ok = sameSet(sel[idx] || [], q.answer || [])
    setChecked({ ...checked, [idx]: true })
    recordAnswer(qid(q), ok)
    onProgress && onProgress()
  }

  const submitAll = () => {
    roundQs.forEach((item, qi) => {
      const pos = posOf(qi)
      recordAnswer(qid(item), sameSet(sel[pos] || [], item.answer || []))
    })
    setSubmitted(true)
    setConfirmSubmit(false)
    onProgress && onProgress()
  }

  const endScore = () => {
    let ok = 0
    roundQs.forEach((item, qi) => {
      if (sameSet(sel[posOf(qi)] || [], item.answer || [])) ok += 1
    })
    return ok
  }

  const endWrong = () =>
    roundQs.filter((item, qi) => !sameSet(sel[posOf(qi)] || [], item.answer || []))

  // ---------- Màn hình bắt đầu ----------
  if (!started) {
    return (
      <div className="page">
        <button className="btn btn-ghost" onClick={onExit}>
          ← Về trang chủ
        </button>
        <header className="page-head">
          <p className="eyebrow">✦ Ôn tập ✦</p>
          <h1>{title}</h1>
          <p className="lede">{subtitle}</p>
        </header>

        {remember && remember.length > 0 && (
          <section className="remember-card">
            <h2>✦ Nhớ nhanh</h2>
            <p className="remember-hint">Đọc kỹ phần này trước khi làm bài nhé</p>
            <ul>
              {remember.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </section>
        )}

        <section className="start-card">
          <h2>Chọn cách làm bài</h2>
          <div className="mode-row">
            <button
              className={`mode-card ${mode === 'instant' ? 'active' : ''}`}
              onClick={() => setMode('instant')}
            >
              <span className="mode-title">Chấm từng câu</span>
              <span className="mode-desc">Trả lời xong biết đúng sai ngay</span>
            </button>
            <button
              className={`mode-card ${mode === 'end' ? 'active' : ''}`}
              onClick={() => setMode('end')}
            >
              <span className="mode-title">Làm xong mới chấm</span>
              <span className="mode-desc">Làm hết {total} câu rồi nộp bài</span>
            </button>
          </div>
          <label className="shuffle-line">
            <input
              type="checkbox"
              checked={doShuffle}
              onChange={(e) => setDoShuffle(e.target.checked)}
            />
            Xáo trộn thứ tự câu hỏi
          </label>
          <button className="btn btn-primary btn-big" onClick={start}>
            Bắt đầu làm bài ✦
          </button>
        </section>
      </div>
    )
  }

  // ---------- Kết quả (kiểu làm xong mới chấm) ----------
  if (submitted) {
    const ok = endScore()
    const pct = total ? Math.round((ok / total) * 100) : 0
    const wrong = endWrong()
    return (
      <div className="page">
        <div className="results-card">
          <Sparkles />
          <p className="eyebrow">✦ Kết quả ✦</p>
          <p className="results-score">
            {ok} / {total}
          </p>
          <p className="results-pct">{pct}% đúng</p>
          <p className="results-msg">{scoreMessage(pct)}</p>
          <div className="results-actions">
            {wrong.length > 0 && (
              <button className="btn btn-primary" onClick={() => restart(wrong)}>
                Ôn lại {wrong.length} câu sai
              </button>
            )}
            <button className="btn btn-gold" onClick={() => restart()}>
              Làm lại từ đầu
            </button>
            <button className="btn btn-ghost" onClick={onExit}>
              Về trang chủ
            </button>
          </div>
        </div>

        <h2 className="section-title">Xem lại từng câu</h2>
        <div className="review-list">
          {order.map((qi, pos) => {
            const item = roundQs[qi]
            const mine = sel[pos] || []
            const okQ = sameSet(mine, item.answer || [])
            return (
              <article className={`review-item ${okQ ? 'ok' : 'bad'}`} key={qi}>
                <p className="review-head">
                  <span className="review-mark">{okQ ? '✓ Đúng' : '✗ Sai'}</span>
                  <span className="review-no">Câu {pos + 1}</span>
                </p>
                <p className="review-q">{item.text}</p>
                <p className="review-a">
                  Bạn chọn: <b>{mine.length ? letters(mine) : '— chưa chọn —'}</b>
                  {'  •  '}
                  Đáp án đúng: <b>{letters(item.answer || [])}</b>
                </p>
              </article>
            )
          })}
        </div>
      </div>
    )
  }

  // ---------- Màn hình làm bài ----------
  const isChecked = !!checked[idx]
  const isOk = isChecked && isCorrectPos(idx)
  const picked = sel[idx] || []

  return (
    <div className="page quiz-page">
      <div className="quiz-top">
        <button className="btn btn-ghost btn-small" onClick={onExit}>
          ← Thoát
        </button>
        <p className="quiz-title">{title}</p>
        <p className="quiz-count">
          Câu {idx + 1} / {total}
        </p>
      </div>
      <div className="progress-track quiz-progress">
        <div
          className="progress-fill"
          style={{ width: `${((idx + 1) / total) * 100}%` }}
        />
      </div>

      <div className="quiz-layout">
        <div className="quiz-main">
          {remember && remember.length > 0 && (
            <details className="remember-mini">
              <summary>✦ Xem lại Nhớ nhanh</summary>
              <ul>
                {remember.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </details>
          )}

          <article className="q-card">
            <p className="q-no">
              Câu {idx + 1}
              {q.multi && <span className="q-multi">Chọn nhiều đáp án</span>}
            </p>
            <p className="q-text">{q.text}</p>
            <div className="opts">
              {q.options.map((text, oi) => {
                const letter = q.optionKeys[oi]
                const isPicked = picked.includes(letter)
                const isAnswer = (q.answer || []).includes(letter)
                let cls = 'opt'
                if (isPicked) cls += ' picked'
                if (isChecked) {
                  if (isAnswer) cls += ' correct'
                  else if (isPicked) cls += ' wrong'
                  else cls += ' dim'
                }
                return (
                  <button
                    key={letter}
                    className={cls}
                    disabled={isChecked}
                    onClick={() => (q.multi ? toggleMulti(letter) : chooseSingle(letter))}
                  >
                    <span className="opt-box">{q.multi ? (isPicked ? '✓' : '') : letter}</span>
                    {!q.multi && <span className="opt-letter">{letter}</span>}
                    <span className="opt-text">{text}</span>
                  </button>
                )
              })}
            </div>

            {q.multi && !isChecked && mode === 'instant' && (
              <button
                className="btn btn-primary btn-block"
                disabled={picked.length === 0}
                onClick={checkMulti}
              >
                Kiểm tra đáp án
              </button>
            )}

            {isChecked && (
              <div className={`feedback ${isOk ? 'good' : 'bad'}`}>
                {isOk ? (
                  <p>✦ Chính xác rồi nè, giỏi lắm!</p>
                ) : (
                  <p>
                    Chưa đúng rồi — đáp án đúng là <b>{letters(q.answer || [])}</b>. Ghi nhớ
                    nhé!
                  </p>
                )}
                {q.explanation && <p className="explanation">{q.explanation}</p>}
              </div>
            )}
          </article>

          {mode === 'instant' && allChecked && (
            <div className="results-card mini">
              <Sparkles />
              <p className="eyebrow">✦ Xong hết rồi ✦</p>
              <p className="results-score">
                {correctCount} / {total}
              </p>
              <p className="results-msg">
                {scoreMessage(total ? Math.round((correctCount / total) * 100) : 0)}
              </p>
              <div className="results-actions">
                {wrongNow.length > 0 && (
                  <button className="btn btn-primary" onClick={() => restart(wrongNow)}>
                    Ôn lại {wrongNow.length} câu sai
                  </button>
                )}
                <button className="btn btn-gold" onClick={() => restart()}>
                  Làm lại từ đầu
                </button>
                <button className="btn btn-ghost" onClick={onExit}>
                  Về trang chủ
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="quiz-side">
          <div className="side-score">
            <span>
              Đúng <b>{correctCount}</b>
            </span>
            <span>
              Đã làm <b>{mode === 'instant' ? answeredCount : Object.keys(sel).filter((k) => (sel[k] || []).length).length}</b> / {total}
            </span>
          </div>
          <button className="btn btn-ghost btn-block" onClick={() => setShowNav((v) => !v)}>
            {showNav ? 'Ẩn danh sách câu ▴' : 'Xem tất cả câu ▾'}
          </button>
          {showNav && (
            <div className="nav-grid">
              {order.map((qi, pos) => {
                const answered = (sel[pos] || []).length > 0
                let cls = 'nav-dot'
                if (pos === idx) cls += ' current'
                if (mode === 'instant' && checked[pos])
                  cls += isCorrectPos(pos) ? ' ok' : ' bad'
                else if (answered) cls += ' answered'
                return (
                  <button key={qi} className={cls} onClick={() => setIdx(pos)}>
                    {pos + 1}
                  </button>
                )
              })}
            </div>
          )}
          {mode === 'end' && (
            <button
              className="btn btn-primary btn-block"
              onClick={() => {
                if (confirmSubmit) submitAll()
                else setConfirmSubmit(true)
              }}
            >
              {confirmSubmit ? 'Chắc chắn nộp bài nhé?' : 'Nộp bài'}
            </button>
          )}
        </aside>
      </div>

      <div className="bottom-bar">
        <button
          className="btn btn-ghost"
          disabled={idx === 0}
          onClick={() => setIdx((i) => Math.max(0, i - 1))}
        >
          ← Câu trước
        </button>
        <button
          className="btn btn-primary"
          disabled={idx === total - 1}
          onClick={() => setIdx((i) => Math.min(total - 1, i + 1))}
        >
          Câu sau →
        </button>
      </div>
    </div>
  )
}
