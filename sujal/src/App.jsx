import React, { useState, useCallback, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'

// Layout component
const Layout = ({ children }) => (
  <div className="min-h-screen w-screen bg-gray-50 text-gray-900">
    <nav className="bg-white shadow-md">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <h1 className="font-semibold text-lg">Translator & RandomString</h1>
        <div className="flex gap-3">
          <Link to="/" className="px-3 py-1 rounded hover:bg-gray-100">Translator</Link>
          <Link to="/random" className="px-3 py-1 rounded hover:bg-gray-100">Random Generator</Link>
        </div>
      </div>
    </nav>

    <main className="max-w-4xl mx-auto p-6">{children}</main>

    <footer className="text-center p-4 text-sm text-gray-500">
      Built with React, react-router-dom & Tailwind — RapidAPI used for translation
    </footer>
  </div>
)

function Translator() {
  const [text, setText] = useState('Hello, how are you?')
  const [target, setTarget] = useState('es')
  const [translated, setTranslated] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const languages = [
    { code: 'es', name: 'Spanish' },
    { code: 'hi', name: 'Hindi' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'zh', name: 'Chinese (Simplified)' },
    { code: 'ja', name: 'Japanese' },
    { code: 'ar', name: 'Arabic' },
    { code: 'ru', name: 'Russian' },
  ]

const translateText = async () => {
  setLoading(true)
  setError(null)
  setTranslated('')
  try {
    const key = import.meta.env.VITE_RAPIDAPI_KEY
    if (!key) throw new Error('Missing RapidAPI key.')

    const url = 'https://google-translate113.p.rapidapi.com/api/v1/translator/json'

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-rapidapi-host': 'google-translate113.p.rapidapi.com',
        'x-rapidapi-key': key,
      },
      body: JSON.stringify({
        from: 'auto',
        to: target, // e.g. 'hi', 'fr', 'es'
        json: { text: text },
      }),
    })

    if (!response.ok) {
      const errText = await response.text()
      throw new Error(`API Error: ${response.status} - ${errText}`)
    }

    const data = await response.json()
    const output = data?.trans?.text || data?.result || 'No translation received'
    setTranslated(output)
  } catch (err) {
    setError(err.message)
  } finally {
    setLoading(false)
  }
}




  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Text Translator</h2>

      <label className="block">
        <span className="text-sm text-gray-600">English input</span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          className="mt-1 block w-full rounded border-gray-200 shadow-sm p-3"
        />
      </label>

      <div className="flex gap-3 items-center">
        <label className="flex-1">
          <span className="text-sm text-gray-600">Target language</span>
          <select
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="mt-1 block w-full rounded border-gray-200 p-2"
          >
            {languages.map((l) => (
              <option key={l.code} value={l.code}>{l.name}</option>
            ))}
          </select>
        </label>

        <div>
          <button
            onClick={translateText}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-black  rounded disabled:opacity-60"
          >
            {loading ? 'Translating...' : 'Translate'}
          </button>
        </div>
      </div>

      <div>
        <label className="block">
          <span className="text-sm text-gray-600">Translated output</span>
          <textarea value={translated} readOnly rows={5} className="mt-1 block w-full rounded border-gray-200 p-3 bg-white" />
        </label>
        {error && <p className="text-red-600 mt-2">Error: {error}</p>}
      </div>
    </div>
  )
}

function RandomGenerator() {
  const [length, setLength] = useState(12)
  const [charset, setCharset] = useState('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789')
  const [result, setResult] = useState('')
  const [auto, setAuto] = useState(false)

  const generate = useCallback(() => {
    let out = ''
    for (let i = 0; i < Number(length); i++) {
      out += charset.charAt(Math.floor(Math.random() * charset.length))
    }
    setResult(out)
  }, [length, charset])

  useEffect(() => {
    if (auto) generate()
  }, [auto, length, charset, generate])

  useEffect(() => {
    generate()
  }, [])

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Random String Generator</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
        <label className="col-span-2">
          <span className="text-sm text-gray-600">Length</span>
          <input type="number" min={1} max={256} value={length} onChange={(e) => setLength(e.target.value)} className="mt-1 block w-full rounded border-gray-200 p-2" />
        </label>

        <div>
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} />
            <span className="text-sm text-gray-600">Auto-generate on change</span>
          </label>
        </div>
      </div>

      <label>
        <span className="text-sm text-gray-600">Charset (edit to include/exclude characters)</span>
        <input value={charset} onChange={(e) => setCharset(e.target.value)} className="mt-1 block w-full rounded border-gray-200 p-2" />
      </label>

      <div className="flex gap-3">
        <button onClick={generate} className="px-4 py-2 bg-green-600 text-black rounded">Generate</button>
        <button onClick={() => setResult('')} className="px-4 py-2 bg-gray-200 rounded">Clear</button>
        <button onClick={() => navigator.clipboard?.writeText(result)} disabled={!result} className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-60">Copy</button>
      </div>

      <div>
        <label>
          <span className="text-sm text-gray-600">Result</span>
          <input value={result} readOnly className="mt-1 block w-full rounded border-gray-200 p-3 bg-white font-mono" />
        </label>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Translator />} />
          <Route path="/random" element={<RandomGenerator />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}

