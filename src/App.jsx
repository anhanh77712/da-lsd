import { useEffect, useMemo, useState } from 'react'
import data from './data/questions.json'
import { loadProgress, resetProgress } from './lib/progress.js'
import Quiz from './components/Quiz.jsx'
import MockTest from './components/MockTest.jsx'
import EssayView from './components/EssayView.jsx'
import ReasoningView from './components/ReasoningView.jsx'
import ReferenceView from './components/ReferenceView.jsx'
import Sparkles from './components/Sparkles.jsx'

export default function App() {
  const [view, setView] = useState('home') // home | lesson | mock | wrong | essay | reasoning | reference
  const [lessonId, setLessonId] = useState(null)
  const [progress, setProgress] = useState(loadProgress)

  const refresh = () => setProgress(loadProgress())

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [view, lessonId])

  const allQs = useMemo(
    () => data.lessons.flatMap((l) => l.questions.map((q) => ({ ...q, lessonId: l.id }))),
    [],
  )

  const mainProgress = Object.entries(progress).filter(([k]) => k.startsWith('B'))
  const doneCount = mainProgress.length
  const correctCount = mainProgress.filter(([, p]) => p.correct).length
  const accuracy = doneCount ? Math.round((correctCount / doneCount) * 100) : 0

  const wrongQs = useMemo(
    () =>
      allQs.filter((q) => {
        const p = progress[`B${q.lessonId}Q${q.n}`]
        return p && !p.correct
      }),
    [allQs, progress],
  )

  const lessonStats = (lesson) => {
    let done = 0
    let correct = 0
    for (const q of lesson.questions) {
      const p = progress[`B${lesson.id}Q${q.n}`]
      if (p) {
        done += 1
        if (p.correct) correct += 1
      }
    }
    return { done, correct, total: lesson.questions.length }
  }

  const goHome = () => {
    setView('home')
    setLessonId(null)
  }

  const lesson = lessonId ? data.lessons.find((l) => l.id === lessonId) : null

  return (
    <div className="app">
      <div className="sky" aria-hidden="true">
        <span className="twinkle t1">✦</span>
        <span className="twinkle t2">✦</span>
        <span className="twinkle t3">✦</span>
        <span className="twinkle t4">✦</span>
        <span className="twinkle t5">✦</span>
        <span className="twinkle t6">✦</span>
        <span className="twinkle t7">✦</span>
        <span className="twinkle t8">❀</span>
        <span className="twinkle t9">✦</span>
      </div>

      <div className="container">
        {view === 'home' && (
          <main className="page">
            <header className="hero">
              <Sparkles />
              <span className="hero-crown" aria-hidden="true">
                ♛
              </span>
              <p className="eyebrow">✦ Lịch sử Đảng ✦</p>
              <h1>
                Ôn trắc nghiệm
                <span className="hero-num">600 câu</span>
              </h1>
              <p className="lede">
                17 bài theo slide tổng kết • Đáp án đã sửa • Thêm 51 câu suy luận kèm giải thích
              </p>
              <p className="hero-tag">Cùng công chúa Ori ôn bài thật vui nhé</p>
              <div className="gold-rule">
                <span>✦</span>
              </div>

              <div className="stats-row">
                <div className="stat-card">
                  <span className="stat-num">{doneCount}</span>
                  <span className="stat-label">/ 600 câu đã làm</span>
                </div>
                <div className="stat-card">
                  <span className="stat-num">{accuracy}%</span>
                  <span className="stat-label">tỉ lệ đúng</span>
                </div>
                <div className="stat-card">
                  <span className="stat-num">{wrongQs.length}</span>
                  <span className="stat-label">câu đang sai</span>
                </div>
              </div>

              <div className="actions-row">
                <button
                  className="action-card action-main"
                  onClick={() => setView('mock')}
                >
                  <span className="action-icon">♛</span>
                  <span className="action-title">Thi thử</span>
                  <span className="action-desc">Chọn bài, chọn số câu</span>
                </button>
                <button
                  className="action-card"
                  onClick={() => setView('wrong')}
                  disabled={wrongQs.length === 0}
                >
                  <span className="action-icon">❀</span>
                  <span className="action-title">Ôn câu sai</span>
                  <span className="action-desc">
                    {wrongQs.length === 0 ? 'Chưa có câu sai nè' : `${wrongQs.length} câu cần ôn lại`}
                  </span>
                </button>
                <button className="action-card" onClick={() => setView('reasoning')}>
                  <span className="action-icon">✦</span>
                  <span className="action-title">Suy luận bổ sung</span>
                  <span className="action-desc">51 câu kèm giải thích</span>
                </button>
                <button className="action-card" onClick={() => setView('reference')}>
                  <span className="action-icon">☰</span>
                  <span className="action-title">Tra nhanh</span>
                  <span className="action-desc">Niên biểu, đại hội, khẩu hiệu</span>
                </button>
                <button className="action-card" onClick={() => setView('essay')}>
                  <span className="action-icon">✎</span>
                  <span className="action-title">Tự luận</span>
                  <span className="action-desc">13 câu có dàn ý</span>
                </button>
              </div>
            </header>

            <h2 className="section-title">17 bài ôn tập</h2>
            <div className="lesson-grid">
              {data.lessons.map((l) => {
                const s = lessonStats(l)
                const pct = s.total ? Math.round((s.done / s.total) * 100) : 0
                return (
                  <article
                    className="lesson-card"
                    key={l.id}
                    onClick={() => {
                      setLessonId(l.id)
                      setView('lesson')
                    }}
                  >
                    <div className="lesson-top">
                      <span className="lesson-no">Bài {l.id}</span>
                      <span className="lesson-count">{l.questions.length} câu</span>
                    </div>
                    <h3 className="lesson-title">{l.title}</h3>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="lesson-meta">
                      {s.done === 0
                        ? 'Chưa làm — bấm để bắt đầu'
                        : `Đã làm ${s.done}/${s.total} • Đúng ${s.correct}`}
                    </p>
                  </article>
                )
              })}
            </div>

            <footer className="home-foot">
              <p>Tiến độ được lưu trên máy của bạn, không cần tài khoản.</p>
              {doneCount > 0 && (
                <button
                  className="btn btn-ghost btn-small"
                  onClick={() => {
                    if (window.confirm('Xóa hết tiến độ đã làm nhé?')) {
                      resetProgress()
                      refresh()
                    }
                  }}
                >
                  Đặt lại tiến độ
                </button>
              )}
            </footer>
          </main>
        )}

        {view === 'lesson' && lesson && (
          <Quiz
            key={`lesson-${lesson.id}`}
            questions={lesson.questions.map((q) => ({ ...q, lessonId: lesson.id }))}
            title={`Bài ${lesson.id} — ${lesson.title}`}
            subtitle={`${lesson.questions.length} câu trắc nghiệm`}
            remember={lesson.remember}
            onExit={goHome}
            onProgress={refresh}
          />
        )}

        {view === 'mock' && (
          <MockTest lessons={data.lessons} onExit={goHome} onProgress={refresh} />
        )}

        {view === 'wrong' &&
          (wrongQs.length === 0 ? (
            <div className="page">
              <button className="btn btn-ghost" onClick={goHome}>
                ← Về trang chủ
              </button>
              <div className="empty-card">
                <p className="empty-big">✦</p>
                <h1>Chưa có câu sai nè</h1>
                <p>Làm bài rồi quay lại đây ôn những câu mình làm sai nhé.</p>
              </div>
            </div>
          ) : (
            <Quiz
              key={`wrong-${wrongQs.length}`}
              questions={wrongQs}
              title="Ôn câu sai"
              subtitle={`${wrongQs.length} câu bạn đang làm sai — làm đúng là hết sai`}
              onExit={goHome}
              onProgress={refresh}
            />
          ))}

        {view === 'essay' && (
          <EssayView essay={data.essay} essayTable={data.essayTable} onExit={goHome} />
        )}

        {view === 'reasoning' && (
          <ReasoningView
            reasoning={data.reasoning}
            onExit={goHome}
            onProgress={refresh}
          />
        )}

        {view === 'reference' && (
          <ReferenceView reference={data.reference} onExit={goHome} />
        )}
      </div>
    </div>
  )
}
