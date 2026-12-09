/**
 * Sparkles — những ngôi sao và cánh hoa pastel rơi bay nhẹ nhàng.
 * Chỉ dùng CSS, không dùng ảnh, không dùng emoji.
 * Đặt trong một thẻ có position: relative để giữ hiệu ứng ở trong thẻ đó.
 */
const PIECES = [
  { left: '4%', delay: '0s', dur: '7s', size: 13, char: '✦', color: '#d9b45b' },
  { left: '12%', delay: '1.2s', dur: '8s', size: 10, char: '•', color: '#e78fb1' },
  { left: '22%', delay: '0.6s', dur: '6.5s', size: 15, char: '✦', color: '#c9aeee' },
  { left: '31%', delay: '2s', dur: '7.5s', size: 11, char: '❀', color: '#e78fb1' },
  { left: '40%', delay: '0.3s', dur: '8.5s', size: 12, char: '✦', color: '#d9b45b' },
  { left: '48%', delay: '1.6s', dur: '6s', size: 9, char: '•', color: '#9b7ed9' },
  { left: '57%', delay: '0.9s', dur: '7s', size: 14, char: '✦', color: '#e78fb1' },
  { left: '66%', delay: '2.4s', dur: '8s', size: 10, char: '❀', color: '#d9b45b' },
  { left: '74%', delay: '0.2s', dur: '6.8s', size: 13, char: '✦', color: '#c9aeee' },
  { left: '83%', delay: '1.8s', dur: '7.8s', size: 11, char: '•', color: '#e78fb1' },
  { left: '91%', delay: '1s', dur: '6.3s', size: 14, char: '✦', color: '#d9b45b' },
  { left: '97%', delay: '2.8s', dur: '8.2s', size: 10, char: '❀', color: '#9b7ed9' },
]

export default function Sparkles() {
  return (
    <div className="sparkles" aria-hidden="true">
      {PIECES.map((p, i) => (
        <span
          key={i}
          style={{
            left: p.left,
            animationDelay: p.delay,
            animationDuration: p.dur,
            fontSize: p.size,
            color: p.color,
          }}
        >
          {p.char}
        </span>
      ))}
    </div>
  )
}
