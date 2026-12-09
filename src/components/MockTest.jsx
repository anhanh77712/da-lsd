import { useMemo, useState } from 'react'
import { recordAnswer, qidOf } from '../lib/progress.js'
import { scoreMessage } from './Quiz.jsx'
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

const COUNTS = [10, 20, 30, 50]

export default function MockTest({ lessons, onExit, onProgress }) {
  const [phase, setPhase] = useState('setup') // setup | exam
  const [picked, setPicked] = useState(() => new Set(lessons.map((l) => l.id)))
  const [count, setCount] = useState(10) // 0 = tất cả câu trong các bài đã chọn
  const [doShuffle, setDoShuffle] = useState(true)
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [confirmSubmit, setConfirmSubmit] = useState(false)

  const pool = useMemo(
    () =>
      lessons
        .filter((l) => picked.has(l.id))
        .flatMap((l) => l.questions.map((q) => ({ ...q, lessonId: l.id }))),
    [lessons, picked],
  )

  const answeredCount = Object.values(answers).filter((a) => a.length > 0).length
  const total = questions.length
  const correctCount = submitted
    ? questions.filter((q, i) => sameSet(answers[i] || [], q.answer || [])).length
    : 0
  const wrongQs = submitted
    ? questions.filter((q, i) => !sameSet(answers[i] || [], q.answer || []))
    : []

  const toggleLesson = (id) => {
    setPicked((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const selectAll = () => setPicked(new Set(lessons.map((l) => l.id)))
  const selectNone = () => setPicked(new Set())

  const startExam = () => {
    const n = count === 0 ? pool.length : Math.min(count, pool.length)
    const qs = (doShuffle ? shuffleArr(pool) : [...pool]).slice(0, n)
    setQuestions(qs)
    setAnswers({})
    setSubmitted(false)
    setConfirmSubmit(false)
    setPhase('exam')
    window.scrollTo(0, 0)
  }

  const chooseSingle = (i, letter) => {
    if (submitted) return
    setAnswers({ ...answers, [i]: [letter] })
  }

  const toggleMulti = (i, letter) => {
    if (submitted) return
    const cur = answers[i] || []
    const next = cur.includes(letter) ? cur.filter((x) => x !== letter) : [...cur, letter]
    setAnswers({ ...answers, [i]: next })
  }

  const submit = () => {
    questions.forEach((item, i) => {
      recordAnswer(
        qidOf(item.lessonId, item.n),
        sameSet(answers[i] || [], item.answer || []),
      )
    })
    setSubmitted(true)
    setConfirmSubmit(false)
    onProgress && onProgress()
    window.scrollTo(0, 0)
  }

  const retryWrong = () => {
    setQuestions(wrongQs)
    setAnswers({})
    setSubmitted(false)
    setConfirmSubmit(false)
    window.scrollTo(0, 0)
  }

  const backToSetup = () => {
    setPhase('setup')
    setSubmitted(false)
    setAnswers({})
    setConfirmSubmit(false)
  }

  // ---------- Chọn bài + số câu ----------
  if (phase === 'setup') {
    return (
      <div className="page">
        <button className="btn btn-ghost" onClick={onExit}>
          ← Về trang chủ
        </button>
        <header className="page-head">
          <p className="eyebrow">✦ Thi thử ✦</p>
          <h1>Thi thử theo ý mình</h1>
          <p className="lede">Chọn bài muốn thi, chọn số câu, làm hết rồi nộp một lần</p>
        </header>

        <section className="setup-card">
          <div className="setup-head">
            <h2>Chọn bài thi</h2>
            <div className="setup-tools">
              <button className="btn btn-ghost btn-small" onClick={selectAll}>
                Chọn tất cả
              </button>
              <button className="btn btn-ghost btn-small" onClick={selectNone}>
                Bỏ chọn hết
              </button>
            </div>
          </div>
          <div className="pick-grid">
            {lessons.map((l) => {
              const on = picked.has(l.id)
              return (
                <button
                  key={l.id}
                  className={`pick-card ${on ? 'picked' : ''}`}
                  onClick={() => toggleLesson(l.id)}
                  aria-pressed={on}
                >
                  <span className="pick-check">{on ? '✓' : ''}</span>
                  <span className="pick-body">
                    <span className="pick-no">Bài {l.id}</span>
                    <span className="pick-title">{l.title}</span>
                    <span className="pick-count">{l.questions.length} câu</span>
                  </span>
                </button>
              )
            })}
          </div>
          <p className="pool-info">
            Đang chọn <b>{picked.size}</b> bài • <b>{pool.length}</b> câu trong ngân hàng đề
          </p>
        </section>

        <section className="setup-card">
          <h2>Chọn số câu hỏi</h2>
          <div className="count-row">
            {COUNTS.map((c) => (
              <button
                key={c}
                className={`count-btn ${count === c ? 'active' : ''}`}
                disabled={pool.length < c}
                onClick={() => setCount(c)}
              >
                {c} câu
              </button>
            ))}
            <button
              className={`count-btn ${count === 0 ? 'active' : ''}`}
              disabled={pool.length === 0}
              onClick={() => setCount(0)}
            >
              Tất cả ({pool.length} câu)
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
          <button
            className="btn btn-primary btn-big btn-block"
            disabled={pool.length === 0}
            onClick={startExam}
          >
            Bắt đầu thi ✦ {count === 0 ? pool.length : Math.min(count, pool.length)} câu
          </button>
        </section>
      </div>
    )
  }

  // ---------- Làm bài: hiện hết câu, nộp một lần ----------
  const pct = total ? Math.round((correctCount / total) * 100) : 0
  const unanswered = total - answeredCount

  return (
    <div className="page quiz-page">
      <div className="quiz-top">
        <button className="btn btn-ghost btn-small" onClick={backToSetup}>
          ← Đổi bài thi
        </button>
        <p className="quiz-title">Thi thử</p>
        <p className="quiz-count">
          Đã làm {answeredCount} / {total}
        </p>
      </div>
      <div className="progress-track quiz-progress">
        <div
          className="progress-fill"
          style={{ width: `${total ? (answeredCount / total) * 100 : 0}%` }}
        />
      </div>

      {submitted && (
        <div className="results-card">
          <Sparkles />
          <p className="eyebrow">✦ Kết quả ✦</p>
          <p className="results-score">
            {correctCount} / {total}
          </p>
          <p className="results-pct">{pct}% đúng</p>
          <p className="results-msg">{scoreMessage(pct)}</p>
          <div className="results-actions">
            {wrongQs.length > 0 && (
              <button className="btn btn-primary" onClick={retryWrong}>
                Ôn lại {wrongQs.length} câu sai
              </button>
            )}
            <button className="btn btn-gold" onClick={backToSetup}>
              Thi đề khác
            </button>
            <button className="btn btn-ghost" onClick={onExit}>
              Về trang chủ
            </button>
          </div>
        </div>
      )}

      <div className="exam-list">
        {questions.map((q, i) => {
          const pickedAns = answers[i] || []
          const isOk = submitted && sameSet(pickedAns, q.answer || [])
          return (
            <article className="q-card" key={`${q.lessonId}-${q.n}`}>
              <p className="q-no">
                Câu {i + 1}
                <span className="q-lesson">Bài {q.lessonId}</span>
                {q.multi && <span className="q-multi">Chọn nhiều đáp án</span>}
                {submitted && (
                  <span className={`q-mark ${isOk ? 'ok' : 'bad'}`}>
                    {isOk ? '✓ Đúng' : '✗ Sai'}
                  </span>
                )}
              </p>
              <p className="q-text">{q.text}</p>
              <div className="opts">
                {q.options.map((text, oi) => {
                  const letter = q.optionKeys[oi]
                  const isPicked = pickedAns.includes(letter)
                  const isAnswer = (q.answer || []).includes(letter)
                  let cls = 'opt'
                  if (isPicked) cls += ' picked'
                  if (submitted) {
                    if (isAnswer) cls += ' correct'
                    else if (isPicked) cls += ' wrong'
                    else cls += ' dim'
                  }
                  return (
                    <button
                      key={letter}
                      className={cls}
                      disabled={submitted}
                      onClick={() => (q.multi ? toggleMulti(i, letter) : chooseSingle(i, letter))}
                    >
                      <span className="opt-box">{q.multi ? (isPicked ? '✓' : '') : letter}</span>
                      {!q.multi && <span className="opt-letter">{letter}</span>}
                      <span className="opt-text">{text}</span>
                    </button>
                  )
                })}
              </div>
              {submitted && !isOk && (
                <div className="feedback bad">
                  <p>
                    Đáp án đúng là <b>{letters(q.answer || [])}</b>
                    {pickedAns.length === 0 && ' — câu này bạn chưa chọn gì'}
                  </p>
                </div>
              )}
              {submitted && isOk && (
                <div className="feedback good">
                  <p>✦ Chính xác rồi nè!</p>
                </div>
              )}
            </article>
          )
        })}
      </div>

      {submitted ? (
        <div className="results-card mini">
          <Sparkles />
          <p className="results-msg">
            {correctCount} / {total} câu đúng ({pct}%)
          </p>
          <div className="results-actions">
            {wrongQs.length > 0 && (
              <button className="btn btn-primary" onClick={retryWrong}>
                Ôn lại {wrongQs.length} câu sai
              </button>
            )}
            <button className="btn btn-gold" onClick={backToSetup}>
              Thi đề khác
            </button>
            <button className="btn btn-ghost" onClick={onExit}>
              Về trang chủ
            </button>
          </div>
        </div>
      ) : (
        <div className="bottom-bar">
          <span className="bottom-info">
            Đã làm {answeredCount} / {total} câu
          </span>
          <button
            className="btn btn-primary"
            onClick={() => {
              if (confirmSubmit) submit()
              else setConfirmSubmit(true)
            }}
          >
            {confirmSubmit
              ? unanswered > 0
                ? `Còn ${unanswered} câu chưa làm — bấm lại để nộp`
                : 'Chắc chắn nộp bài nhé?'
              : 'Nộp bài'}
          </button>
        </div>
      )}
    </div>
  )
}
