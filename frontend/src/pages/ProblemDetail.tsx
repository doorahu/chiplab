import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import Editor from '@monaco-editor/react'
import WaveformViewer from '../components/WaveformViewer'

interface Problem {
  id: string
  title: string
  description: string
  template: string
  difficulty: string
  hints: string[]
  answer?: string
}

export default function ProblemDetail() {
  const { id } = useParams()
  const [problem, setProblem] = useState<Problem | null>(null)
  const [code, setCode] = useState('')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [aiReview, setAiReview] = useState('')
  const [showAnswer, setShowAnswer] = useState(false)

  useEffect(() => {
    fetch(`/api/problems/${id}`)
      .then(res => res.json())
      .then(p => {
        setProblem(p)
        setCode(p.template || '')
      })
      .catch(console.error)
  }, [id])

  const handleRun = async () => {
    setLoading(true)
    setResult(null)
    try {
      const res = await fetch('/api/simulate/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problem_id: id, code }),
      })
      const data = await res.json()
      setResult(data)
    } catch (e) {
      setResult({ status: 'error', message: 'Network error' })
    }
    setLoading(false)
  }

  const handleReview = async () => {
    setAiReview('正在分析...')
    try {
      const body: any = { problem_id: id, code }
      if (result?.status === 'error') {
        body.error_message = result.message
      } else if (result && !result.verdict?.passed) {
        body.stdout = result.stdout || ''
      }
      const res = await fetch('/api/ai/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      setAiReview(data.review)
    } catch (e) {
      setAiReview('AI review failed')
    }
  }

  if (!problem) return <div className="text-white p-10">Loading...</div>

  return (
    <div className="min-h-screen bg-gray-900 text-white flex">
      {/* Left: Problem description */}
      <div className="w-1/3 p-6 border-r border-gray-700 overflow-y-auto">
        <h1 className="text-2xl font-bold mb-4">{problem.title}</h1>
        <span className="text-sm text-green-400">{problem.difficulty}</span>
        <pre className="mt-4 text-gray-300 whitespace-pre-wrap text-sm">
          {problem.description}
        </pre>
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-gray-400 mb-2">Hints:</h3>
          {problem.hints?.map((hint, i) => (
            <p key={i} className="text-sm text-gray-500 mb-1">- {hint}</p>
          ))}
        </div>

        {problem.answer && (
          <div className="mt-6">
            <button
              onClick={() => setShowAnswer(!showAnswer)}
              className="px-3 py-1.5 text-sm bg-yellow-600/20 text-yellow-400 border border-yellow-600/40 rounded hover:bg-yellow-600/30"
            >
              {showAnswer ? '隐藏答案' : '查看答案'}
            </button>
            {showAnswer && (
              <pre className="mt-3 p-3 bg-gray-800 rounded text-sm text-green-300 whitespace-pre-wrap overflow-x-auto">
                {problem.answer}
              </pre>
            )}
          </div>
        )}
      </div>

      {/* Right: Editor + Result */}
      <div className="flex-1 flex flex-col">
        {/* Code editor */}
        <div className="flex-1">
          <Editor
            height="60vh"
            defaultLanguage="verilog"
            theme="vs-dark"
            value={code}
            onChange={(v) => setCode(v || '')}
            options={{ fontSize: 14, minimap: { enabled: false } }}
          />
        </div>

        {/* Action buttons */}
        <div className="p-4 border-t border-gray-700 flex gap-3">
          <button
            onClick={handleRun}
            disabled={loading}
            className="px-4 py-2 bg-green-600 rounded hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? 'Running...' : 'Run Simulation'}
          </button>
          <button
            onClick={handleReview}
            className="px-4 py-2 bg-purple-600 rounded hover:bg-purple-700"
          >
            {result?.status === 'error' || (result && !result.verdict?.passed)
              ? 'AI 分析失败原因'
              : 'AI Review'}
          </button>
        </div>

        {/* Results panel */}
        <div className="h-64 p-4 bg-gray-950 overflow-y-auto border-t border-gray-700">
          {result && (
            <div>
              {result.status === 'error' ? (
                <pre className="text-red-400 text-sm">{result.message}</pre>
              ) : (
                <div>
                  <p className={`font-bold mb-2 ${result.verdict?.passed ? 'text-green-400' : 'text-red-400'}`}>
                    {result.verdict?.passed ? 'PASSED' : 'FAILED'}
                  </p>
                  {result.verdict?.message && !result.verdict?.passed && (
                    <pre className="text-yellow-300 text-sm mb-3 p-2 bg-yellow-900/20 rounded whitespace-pre-wrap">
                      {result.verdict.message}
                    </pre>
                  )}
                  <WaveformViewer data={result.waveform} />
                  <pre className="text-gray-400 text-sm mt-2">{result.stdout}</pre>
                </div>
              )}
            </div>
          )}
          {aiReview && (
            <div className="mt-3 p-3 bg-gray-800 rounded">
              <p className="text-purple-300 text-sm font-semibold mb-1">AI Review:</p>
              <pre className="text-gray-300 text-sm whitespace-pre-wrap">{aiReview}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
