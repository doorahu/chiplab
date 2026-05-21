import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="max-w-4xl mx-auto px-6 py-20">
        <h1 className="text-5xl font-bold mb-6">ChipLab</h1>
        <p className="text-xl text-gray-300 mb-8">
          Interactive learning platform for digital IC design.
          Practice Verilog, simulate circuits, get AI feedback.
        </p>
        <div className="flex gap-4">
          <Link
            to="/problems"
            className="px-6 py-3 bg-blue-600 rounded-lg hover:bg-blue-700 font-medium"
          >
            Start Practicing
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-3 gap-8">
          <div className="p-6 bg-gray-800 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">Online Simulation</h3>
            <p className="text-gray-400">Write Verilog, run simulation, view waveforms — all in browser</p>
          </div>
          <div className="p-6 bg-gray-800 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">AI Tutor</h3>
            <p className="text-gray-400">Get instant code review and hints when you're stuck</p>
          </div>
          <div className="p-6 bg-gray-800 rounded-lg">
            <h3 className="text-lg font-semibold mb-2">Progressive Curriculum</h3>
            <p className="text-gray-400">From basic gates to advanced CDC — learn step by step</p>
          </div>
        </div>
      </div>
    </div>
  )
}
