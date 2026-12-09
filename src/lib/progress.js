// Tiến độ ôn tập — lưu trên trình duyệt (localStorage), không cần tài khoản.
const KEY = 'lsd-progress-v1'

export function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {}
  } catch {
    return {}
  }
}

export function recordAnswer(qid, correct) {
  const p = loadProgress()
  const prev = p[qid] || { attempts: 0, correct: false }
  p[qid] = { attempts: prev.attempts + 1, correct }
  try {
    localStorage.setItem(KEY, JSON.stringify(p))
  } catch {
    // Trình duyệt chặn localStorage thì cứ làm bài bình thường, không lưu được thôi.
  }
  return p
}

export function resetProgress() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // ignore
  }
}

export function qidOf(lessonId, n) {
  return `B${lessonId}Q${n}`
}
