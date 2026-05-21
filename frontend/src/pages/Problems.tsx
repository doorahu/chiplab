import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

interface Problem {
  id: string
  title: string
  difficulty: string
  category: string
  tags: string[]
}

export default function Problems() {
  const [problems, setProblems] = useState<Problem[]>([])

  useEffect(() => {
    fetch('/api/problems/')
      .then(res => res.json())
      .then(setProblems)
      .catch(console.error)
  }, [])

  const difficultyColor = (d: string) => {
    switch (d) {
      case 'easy': return 'text-green-400'
      case 'medium': return 'text-yellow-400'
      case 'hard': return 'text-red-400'
      default: return 'text-gray-400'
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="max-w-4xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-8">Problems</h1>
        <div className="space-y-3">
          {problems.map(p => (
            <Link
              key={p.id}
              to={`/problems/${p.id}`}
              className="block p-4 bg-gray-800 rounded-lg hover:bg-gray-700 transition"
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-gray-500 mr-3">#{p.id}</span>
                  <span className="font-medium">{p.title}</span>
                </div>
                <span className={`text-sm ${difficultyColor(p.difficulty)}`}>
                  {p.difficulty}
                </span>
              </div>
              <div className="mt-2 flex gap-2">
                {p.tags.map(tag => (
                  <span key={tag} className="text-xs px-2 py-0.5 bg-gray-700 rounded">
                    {tag}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
