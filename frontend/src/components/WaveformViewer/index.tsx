import { useRef, useEffect } from 'react'

interface SignalChange {
  time: number
  value: string
}

interface Signal {
  name: string
  type: 'wire' | 'bus'
  changes: SignalChange[]
}

interface WaveformData {
  signals: Signal[]
  endtime: number
}

interface Props {
  data: WaveformData | null
}

const SIGNAL_HEIGHT = 30
const LABEL_WIDTH = 120
const PADDING = 10
const COLORS = {
  wire_high: '#4ade80',
  wire_low: '#4ade80',
  bus: '#60a5fa',
  grid: '#374151',
  text: '#d1d5db',
  background: '#111827',
}

export default function WaveformViewer({ data }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current || !data || !data.signals.length) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const totalHeight = data.signals.length * SIGNAL_HEIGHT + PADDING * 2
    const width = canvas.parentElement?.clientWidth || 800
    canvas.width = width
    canvas.height = totalHeight

    const waveWidth = width - LABEL_WIDTH - PADDING * 2
    const timeScale = waveWidth / (data.endtime || 1)

    // Background
    ctx.fillStyle = COLORS.background
    ctx.fillRect(0, 0, width, totalHeight)

    // Draw each signal
    data.signals.forEach((signal, idx) => {
      const y = PADDING + idx * SIGNAL_HEIGHT
      const midY = y + SIGNAL_HEIGHT / 2

      // Signal name
      ctx.fillStyle = COLORS.text
      ctx.font = '11px monospace'
      ctx.textBaseline = 'middle'
      ctx.fillText(signal.name.split('.').pop() || signal.name, 8, midY)

      // Horizontal grid line
      ctx.strokeStyle = COLORS.grid
      ctx.lineWidth = 0.5
      ctx.beginPath()
      ctx.moveTo(LABEL_WIDTH, y + SIGNAL_HEIGHT - 1)
      ctx.lineTo(width - PADDING, y + SIGNAL_HEIGHT - 1)
      ctx.stroke()

      // Draw waveform
      const x0 = LABEL_WIDTH
      ctx.lineWidth = 1.5

      if (signal.type === 'wire') {
        // Scalar signal (0/1)
        ctx.strokeStyle = COLORS.wire_high
        ctx.beginPath()

        for (let i = 0; i < signal.changes.length; i++) {
          const change = signal.changes[i]
          const nextChange = signal.changes[i + 1]
          const x = x0 + change.time * timeScale
          const endX = nextChange
            ? x0 + nextChange.time * timeScale
            : width - PADDING

          const highY = y + 5
          const lowY = y + SIGNAL_HEIGHT - 5
          const signalY = change.value === '1' ? highY : lowY

          if (i === 0) {
            ctx.moveTo(x, signalY)
          } else {
            ctx.lineTo(x, signalY)
          }
          ctx.lineTo(endX, signalY)
        }
        ctx.stroke()

      } else {
        // Bus signal (multi-bit)
        ctx.strokeStyle = COLORS.bus
        ctx.fillStyle = COLORS.bus

        for (let i = 0; i < signal.changes.length; i++) {
          const change = signal.changes[i]
          const nextChange = signal.changes[i + 1]
          const x = x0 + change.time * timeScale
          const endX = nextChange
            ? x0 + nextChange.time * timeScale
            : width - PADDING

          const topY = y + 5
          const botY = y + SIGNAL_HEIGHT - 5
          const midX = x + 4

          // Draw bus diamond shape
          ctx.beginPath()
          ctx.moveTo(x, midY)
          ctx.lineTo(midX, topY)
          ctx.lineTo(endX - 4, topY)
          ctx.lineTo(endX, midY)
          ctx.lineTo(endX - 4, botY)
          ctx.lineTo(midX, botY)
          ctx.closePath()
          ctx.stroke()

          // Draw value text
          const textWidth = endX - x
          if (textWidth > 20) {
            ctx.fillStyle = COLORS.text
            ctx.font = '9px monospace'
            ctx.textBaseline = 'middle'
            ctx.fillText(change.value, x + 8, midY)
          }
        }
      }
    })

    // Time axis markers
    if (data.endtime > 0) {
      ctx.fillStyle = '#6b7280'
      ctx.font = '9px monospace'
      const step = data.endtime / 5
      for (let t = 0; t <= data.endtime; t += step) {
        const x = LABEL_WIDTH + t * timeScale
        ctx.fillText(`${Math.round(t)}`, x, totalHeight - 2)
      }
    }
  }, [data])

  if (!data || !data.signals.length) {
    return (
      <div className="text-gray-500 text-sm p-4">
        Run simulation to see waveform
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <canvas ref={canvasRef} className="w-full" />
    </div>
  )
}
