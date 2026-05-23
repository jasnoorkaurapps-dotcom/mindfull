'use client'

import { useEffect, useRef, useState } from 'react'
import AIWorkingOverlay from '@/components/ui/AIWorkingOverlay'
import MarkdownRenderer from '@/components/ui/MarkdownRenderer'
import { useI18n } from '@/lib/i18n/LanguageProvider'

const WELLNESS_STORAGE_KEY = 'wellness-meter-local-state-v1'

const copingOptions = [
  'Exercise/Yoga', 'Mindful breathing', 'Talking to friends', 'Creative expression',
  'Nature walks', 'Professional therapy', 'Not sure'
]

const classOptions = ['9', '10', '11', '12', 'Undergraduate', 'Postgraduate', 'Working Professional']
const concernOptions = ['Anxiety', 'Exam Stress', 'Sleep', 'Loneliness', 'Focus', 'Motivation', 'Family Pressure']

type VoiceTarget = 'name' | 'email' | 'class' | 'concern' | 'feelings'

const VOICE_FIELD_ORDER: VoiceTarget[] = ['name', 'email', 'class', 'concern', 'feelings']

const VOICE_TARGET_LABELS: Record<VoiceTarget, string> = {
  name: 'Name',
  email: 'Email',
  class: 'Class',
  concern: 'Main Concern',
  feelings: 'Feelings',
}

type SpeechRecognitionAlternativeLike = { transcript: string }
type SpeechRecognitionResultLike = {
  isFinal: boolean
  length: number
  [index: number]: SpeechRecognitionAlternativeLike
}
type SpeechRecognitionEventLike = {
  resultIndex: number
  results: {
    length: number
    [index: number]: SpeechRecognitionResultLike
  }
}

type SpeechRecognitionInstance = {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  onstart: (() => void) | null
  onend: (() => void) | null
  onerror: ((event: { error: string }) => void) | null
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  start: () => void
  stop: () => void
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance

type WindowWithSpeech = Window & {
  webkitSpeechRecognition?: SpeechRecognitionConstructor
  SpeechRecognition?: SpeechRecognitionConstructor
}

const EMOTION_KEYWORDS = {
  anxiety: ['anxious', 'worried', 'nervous', 'panic', 'fear', 'scared', 'tense', 'restless', 'overwhelmed'],
  stress: ['stress', 'pressure', 'exhausted', 'burned out', 'deadline', 'workload', 'exam', 'overworked'],
  sadness: ['sad', 'depressed', 'down', 'unhappy', 'hopeless', 'lonely', 'empty', 'worthless', 'cry'],
  homesickness: ['homesick', 'miss home', 'miss family', 'miss friends', 'isolated', 'away from home'],
  confusion: ['confused', 'lost', 'don\'t know', 'uncertain', 'unsure', 'stuck', 'directionless'],
  anger: ['angry', 'frustrated', 'irritated', 'mad', 'annoyed', 'resentful', 'unfair'],
  loneliness: ['alone', 'isolated', 'no friends', 'disconnected', 'left out', 'excluded'],
  hope: ['hopeful', 'optimistic', 'better', 'improving', 'progress', 'grateful', 'thankful']
}

function detectEmotions(text: string): string[] {
  const textLower = text.toLowerCase()
  const detected: string[] = []
  for (const [emotion, keywords] of Object.entries(EMOTION_KEYWORDS)) {
    if (keywords.some((kw) => textLower.includes(kw))) detected.push(emotion)
  }
  return detected
}

function getEmotionColor(emotion: string): string {
  const colors: Record<string, string> = {
    anxiety: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40',
    stress: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
    sadness: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
    homesickness: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    confusion: 'bg-slate-500/20 text-slate-300 border-slate-500/40',
    anger: 'bg-red-500/20 text-red-300 border-red-500/40',
    loneliness: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
    hope: 'bg-green-500/20 text-green-300 border-green-500/40',
  }
  return colors[emotion] || 'bg-slate-500/20 text-slate-300 border-slate-500/40'
}

export default function WellnessPage() {
  const { t } = useI18n()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [studentClass, setStudentClass] = useState('')
  const [mainConcern, setMainConcern] = useState('')
  const [query, setQuery] = useState('')
  const [detectedEmotions, setDetectedEmotions] = useState<string[]>([])
  const [anxiety, setAnxiety] = useState(5)
  const [depression, setDepression] = useState(3)
  const [stress, setStress] = useState(5)
  const [homesickness, setHomesickness] = useState(2)
  const [sleep, setSleep] = useState('Restful')
  const [social, setSocial] = useState('Some friends')
  const [coping, setCoping] = useState<string[]>([])
  const [report, setReport] = useState('')
  const [loading, setLoading] = useState(false)
  const [refining, setRefining] = useState(false)
  const [formError, setFormError] = useState('')
  const [feedback, setFeedback] = useState<'yes' | 'partly' | 'no' | null>(null)
  const [followupNote, setFollowupNote] = useState('')
  const [speechSupported, setSpeechSupported] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [speechTarget, setSpeechTarget] = useState<VoiceTarget>('feelings')
  const [speechInterim, setSpeechInterim] = useState('')
  const [speechStatus, setSpeechStatus] = useState('Mic is idle.')

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)
  const speechTargetRef = useRef<VoiceTarget>('feelings')
  const queryRef = useRef('')

  useEffect(() => {
    speechTargetRef.current = speechTarget
  }, [speechTarget])

  useEffect(() => {
    queryRef.current = query
  }, [query])

  const moveToNextVoiceField = () => {
    setSpeechTarget((prev) => {
      const currentIndex = VOICE_FIELD_ORDER.indexOf(prev)
      const nextIndex = currentIndex === VOICE_FIELD_ORDER.length - 1 ? 0 : currentIndex + 1
      const nextTarget = VOICE_FIELD_ORDER[nextIndex]
      setSpeechStatus(`Voice target changed to ${VOICE_TARGET_LABELS[nextTarget]}.`)
      return nextTarget
    })
  }

  const normalizeEmailSpeech = (value: string) => {
    return value
      .toLowerCase()
      .replace(/\s+at\s+/g, '@')
      .replace(/\s+dot\s+/g, '.')
      .replace(/\s+/g, '')
  }

  const pickClosestOption = (spoken: string, options: string[]) => {
    const lower = spoken.trim().toLowerCase()
    const direct = options.find((option) => option.toLowerCase() === lower)
    if (direct) return direct

    const includes = options.find((option) => lower.includes(option.toLowerCase()) || option.toLowerCase().includes(lower))
    if (includes) return includes

    if (lower.includes('under graduate')) return 'Undergraduate'
    if (lower.includes('post graduate')) return 'Postgraduate'
    return null
  }

  const applySpeechToTarget = (transcript: string, target: VoiceTarget) => {
    const cleaned = transcript.trim()
    if (!cleaned) return

    if (target === 'name') {
      setName(cleaned)
      return
    }

    if (target === 'email') {
      setEmail(normalizeEmailSpeech(cleaned))
      return
    }

    if (target === 'class') {
      const matched = pickClosestOption(cleaned, classOptions)
      if (matched) {
        setStudentClass(matched)
        return
      }
      setSpeechStatus('Could not match class. Try saying one from the list.')
      return
    }

    if (target === 'concern') {
      const matched = pickClosestOption(cleaned, concernOptions)
      if (matched) {
        setMainConcern(matched)
        return
      }
      setSpeechStatus('Could not match concern. Try saying one from the list.')
      return
    }

    if (target === 'feelings') {
      const currentQuery = queryRef.current
      const combined = currentQuery.trim() ? `${currentQuery.trim()} ${cleaned}` : cleaned
      handleQueryChange(combined)
    }
  }

  const handleSpeechChunk = (rawChunk: string) => {
    const chunk = rawChunk.trim()
    if (!chunk) return

    const lower = chunk.toLowerCase()
    if (lower === 'next field' || lower === 'next') {
      moveToNextVoiceField()
      return
    }
    if (lower === 'stop listening' || lower === 'stop') {
      recognitionRef.current?.stop()
      return
    }
    if (lower.startsWith('target name')) {
      setSpeechTarget('name')
      setSpeechStatus('Voice target changed to Name.')
      return
    }
    if (lower.startsWith('target email')) {
      setSpeechTarget('email')
      setSpeechStatus('Voice target changed to Email.')
      return
    }
    if (lower.startsWith('target class')) {
      setSpeechTarget('class')
      setSpeechStatus('Voice target changed to Class.')
      return
    }
    if (lower.startsWith('target concern')) {
      setSpeechTarget('concern')
      setSpeechStatus('Voice target changed to Main Concern.')
      return
    }
    if (lower.startsWith('target feelings')) {
      setSpeechTarget('feelings')
      setSpeechStatus('Voice target changed to Feelings.')
      return
    }

    const activeTarget = speechTargetRef.current
    applySpeechToTarget(chunk, activeTarget)
    setSpeechStatus(`Added speech to ${VOICE_TARGET_LABELS[activeTarget]}.`)
  }

  const startListening = () => {
    if (!recognitionRef.current) return
    try {
      setSpeechStatus(`Listening for ${VOICE_TARGET_LABELS[speechTargetRef.current]}...`)
      recognitionRef.current.start()
    } catch {
      setSpeechStatus('Microphone is already running.')
    }
  }

  const stopListening = () => {
    recognitionRef.current?.stop()
  }

  useEffect(() => {
    if (typeof window === 'undefined') return

    const speechWindow = window as WindowWithSpeech
    const SpeechEngine = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition
    if (!SpeechEngine) {
      setSpeechSupported(false)
      setSpeechStatus('Speech input is not supported in this browser.')
      return
    }

    const recognition = new SpeechEngine()
    recognition.lang = 'en-US'
    recognition.continuous = true
    recognition.interimResults = true
    recognition.maxAlternatives = 1

    recognition.onstart = () => {
      setIsListening(true)
    }

    recognition.onend = () => {
      setIsListening(false)
      setSpeechInterim('')
    }

    recognition.onerror = (event) => {
      setSpeechStatus(`Speech error: ${event.error}`)
      setIsListening(false)
    }

    recognition.onresult = (event) => {
      let interimText = ''
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i]
        const text = result[0]?.transcript ?? ''
        if (result.isFinal) {
          handleSpeechChunk(text)
        } else {
          interimText += text
        }
      }
      setSpeechInterim(interimText.trim())
    }

    recognitionRef.current = recognition
    setSpeechSupported(true)
    setSpeechStatus('Speech ready. Choose a field and start speaking.')

    return () => {
      recognition.stop()
      recognitionRef.current = null
    }
  }, [])

  useEffect(() => {
    try {
      const raw = localStorage.getItem(WELLNESS_STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw) as Record<string, unknown>

      if (typeof parsed.name === 'string') setName(parsed.name)
      if (typeof parsed.email === 'string') setEmail(parsed.email)
      if (typeof parsed.studentClass === 'string') setStudentClass(parsed.studentClass)
      if (typeof parsed.mainConcern === 'string') setMainConcern(parsed.mainConcern)
      if (typeof parsed.query === 'string') setQuery(parsed.query)
      if (Array.isArray(parsed.detectedEmotions)) setDetectedEmotions(parsed.detectedEmotions as string[])
      if (typeof parsed.anxiety === 'number') setAnxiety(parsed.anxiety)
      if (typeof parsed.depression === 'number') setDepression(parsed.depression)
      if (typeof parsed.stress === 'number') setStress(parsed.stress)
      if (typeof parsed.homesickness === 'number') setHomesickness(parsed.homesickness)
      if (typeof parsed.sleep === 'string') setSleep(parsed.sleep)
      if (typeof parsed.social === 'string') setSocial(parsed.social)
      if (Array.isArray(parsed.coping)) setCoping(parsed.coping as string[])
      if (typeof parsed.report === 'string') setReport(parsed.report)
      if (parsed.feedback === 'yes' || parsed.feedback === 'partly' || parsed.feedback === 'no' || parsed.feedback === null) {
        setFeedback(parsed.feedback)
      }
      if (typeof parsed.followupNote === 'string') setFollowupNote(parsed.followupNote)
    } catch {
      // Ignore malformed local data and continue with defaults.
    }
  }, [])

  useEffect(() => {
    const snapshot = {
      name,
      email,
      studentClass,
      mainConcern,
      query,
      detectedEmotions,
      anxiety,
      depression,
      stress,
      homesickness,
      sleep,
      social,
      coping,
      report,
      feedback,
      followupNote,
    }

    localStorage.setItem(WELLNESS_STORAGE_KEY, JSON.stringify(snapshot))
  }, [
    name,
    email,
    studentClass,
    mainConcern,
    query,
    detectedEmotions,
    anxiety,
    depression,
    stress,
    homesickness,
    sleep,
    social,
    coping,
    report,
    feedback,
    followupNote,
  ])

  const toggleCoping = (item: string) => {
    setCoping((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]))
  }

  const handleQueryChange = (text: string) => {
    setQuery(text)
    setDetectedEmotions(text.trim() ? detectEmotions(text) : [])
  }

  const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  const profileComplete = Boolean(name.trim() && email.trim() && studentClass.trim())
  const narrativeStrong = query.trim().length >= 25

  const requestGuidance = async (refinementNote?: string) => {
    const res = await fetch('/api/wellness', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query,
        name,
        class: studentClass,
        main_concern: mainConcern,
        major: studentClass,
        year: 'N/A',
        anxiety,
        depression,
        stress,
        homesickness,
        sleep,
        social,
        coping,
        detected_emotions: detectedEmotions,
        refinement_note: refinementNote,
        previous_response: report,
      }),
    })

    const data = await res.json()
    if (!res.ok) {
      setReport(data.error ? `Guidance service error: ${data.error}` : 'Unable to generate guidance right now. Please try again.')
      return
    }

    setReport(data.response || 'Unable to generate guidance.')
  }

  const getGuidance = async () => {
    if (!name.trim() || !email.trim() || !studentClass.trim()) {
      setFormError('Name, Email, and Class are required before generating guidance.')
      return
    }

    if (!isValidEmail(email)) {
      setFormError('Please enter a valid email address.')
      return
    }

    if (!query.trim()) {
      setFormError('Please describe how you are feeling.')
      return
    }

    if (!narrativeStrong) {
      setFormError('For accurate guidance, please add 1-2 more lines about your situation.')
      return
    }

    setFormError('')
    setFeedback(null)
    setFollowupNote('')
    setLoading(true)
    try {
      await requestGuidance()
    } catch {
      setReport('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleRefine = async () => {
    if (!followupNote.trim()) {
      setFormError('Please add what felt off so we can improve the response.')
      return
    }
    setFormError('')
    setRefining(true)
    try {
      await requestGuidance(followupNote)
    } catch {
      setReport('Unable to refine guidance right now. Please try again.')
    } finally {
      setRefining(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_10%_10%,#1e3a8a55,transparent_35%),radial-gradient(circle_at_90%_20%,#9333ea44,transparent_35%),radial-gradient(circle_at_50%_90%,#0ea5e944,transparent_30%),#070b16]">
      <div className="pointer-events-none absolute -top-16 -left-16 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl animate-pulse" />
      <div className="pointer-events-none absolute top-20 right-0 h-80 w-80 rounded-full bg-fuchsia-500/20 blur-3xl animate-pulse" />

      <AIWorkingOverlay isVisible={loading} moduleType="wellness" message="Nurturing your well-being..." />

      <div className="relative z-10 mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-8 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-[0_20px_80px_rgba(14,165,233,0.15)] sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">AI Wellness Meter</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-5xl">Student Wellness</h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
            Personalized wellness guidance in under 60 seconds, designed for students.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-200">Private by design</span>
            <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-200">Not a diagnosis</span>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-200">Student-safe recommendations</span>
          </div>
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
              <span>Step 1: Profile</span>
              <span>Step 2: Guidance</span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-800">
              <div className={`h-2 rounded-full bg-linear-to-r from-cyan-400 to-indigo-500 transition-all ${profileComplete ? 'w-full' : 'w-1/2'}`} />
            </div>
          </div>
        </div>

        <div className="mb-6 rounded-2xl border border-white/10 bg-slate-900/60 p-5 backdrop-blur-xl sm:p-6">
          <h2 className="mb-4 text-base font-bold text-cyan-300">Student Details (Required)</h2>

          <div className="mb-4 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-cyan-200">Voice Fill Assistant</p>
                <p className="text-xs text-cyan-100/80">Fill all fields by speech. Commands: "next field", "target name", "target email", "target class", "target concern", "target feelings", "stop".</p>
              </div>
              <div className="rounded-full border border-cyan-400/40 px-3 py-1 text-xs text-cyan-200">
                {isListening ? 'Listening now' : 'Not listening'}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_auto]">
              <select
                value={speechTarget}
                onChange={(e) => setSpeechTarget(e.target.value as VoiceTarget)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              >
                {VOICE_FIELD_ORDER.map((target) => (
                  <option key={target} value={target}>{VOICE_TARGET_LABELS[target]}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={startListening}
                disabled={!speechSupported || isListening}
                className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-50"
              >
                Start Mic
              </button>
              <button
                type="button"
                onClick={stopListening}
                disabled={!speechSupported || !isListening}
                className="rounded-lg border border-cyan-400/40 bg-transparent px-4 py-2 text-sm font-semibold text-cyan-100 disabled:opacity-50"
              >
                Stop Mic
              </button>
            </div>

            <p className="mt-2 text-xs text-cyan-100/80">{speechStatus}</p>
            {speechInterim && <p className="mt-1 text-xs text-cyan-200">Live transcript: {speechInterim}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-300">Name *</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <p className="mt-1 text-xs text-slate-500">Used to personalize your guidance tone.</p>
            </div>
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-300">Email *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@email.com"
                className="w-full rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <p className="mt-1 text-xs text-slate-500">Validation only for profile quality checks.</p>
            </div>
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-300">Class *</label>
              <select
                value={studentClass}
                onChange={(e) => setStudentClass(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value="">Select class</option>
                {classOptions.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
              <p className="mt-1 text-xs text-slate-500">Helps tailor advice to your academic stage.</p>
            </div>
          </div>

          <div className="mt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-300">Main Concern (Optional)</p>
            <div className="flex flex-wrap gap-2">
              {concernOptions.map((item) => (
                <button
                  key={item}
                  onClick={() => setMainConcern(item)}
                  className={`rounded-full border px-3 py-1.5 text-xs transition ${mainConcern === item ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200' : 'border-slate-700 text-slate-300 hover:border-cyan-500 hover:text-white'}`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          {formError && <p className="mt-3 text-sm font-medium text-rose-400">{formError}</p>}
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5 backdrop-blur-xl sm:p-6">
          <h3 className="text-base font-semibold text-white">🌱 {t('modules.wellness.expressYourFeelings') || 'Express Your Feelings'}</h3>
          <textarea
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder={t('modules.wellness.feelingsPlaceholder') || 'How are you truly feeling? Describe your emotions, thoughts, or situation...'}
            className="mt-3 w-full min-h-30 resize-y rounded-xl border border-slate-700 bg-slate-800/50 px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          <p className="mt-2 text-xs text-slate-500">For better accuracy, write at least 25 characters describing your real situation.</p>

          {detectedEmotions.length > 0 && (
            <div className="mt-3 mb-4">
              <p className="mb-2 text-xs text-slate-400">Detected emotions:</p>
              <div className="flex flex-wrap gap-2">
                {detectedEmotions.map((emotion) => (
                  <span key={emotion} className={`rounded-full border px-3 py-1 text-xs font-medium ${getEmotionColor(emotion)}`}>
                    {emotion.charAt(0).toUpperCase() + emotion.slice(1)}
                  </span>
                ))}
              </div>
            </div>
          )}

          <details className="mb-4 mt-2">
            <summary className="cursor-pointer text-sm font-semibold text-slate-300 hover:text-white">🔍 Self-Check Assessment</summary>
            <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-3">
                <label className="block text-sm text-slate-200">Anxiety: <strong>{anxiety}</strong><input type="range" min={1} max={10} value={anxiety} onChange={(e) => setAnxiety(+e.target.value)} className="w-full" /></label>
                <label className="block text-sm text-slate-200">Sadness: <strong>{depression}</strong><input type="range" min={1} max={10} value={depression} onChange={(e) => setDepression(+e.target.value)} className="w-full" /></label>
                <label className="block text-sm text-slate-200">Academic Stress: <strong>{stress}</strong><input type="range" min={1} max={10} value={stress} onChange={(e) => setStress(+e.target.value)} className="w-full" /></label>
              </div>
              <div className="space-y-3">
                <label className="block text-sm text-slate-200">Homesickness: <strong>{homesickness}</strong><input type="range" min={1} max={10} value={homesickness} onChange={(e) => setHomesickness(+e.target.value)} className="w-full" /></label>
                <label className="block text-sm text-slate-200">Sleep Quality
                  <select value={sleep} onChange={(e) => setSleep(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm">
                    <option>Restful</option><option>Trouble falling asleep</option><option>Waking up tired</option><option>Insomnia</option>
                  </select>
                </label>
                <label className="block text-sm text-slate-200">Social Connections
                  <select value={social} onChange={(e) => setSocial(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm">
                    <option>Strong support</option><option>Some friends</option><option>Feeling isolated</option>
                  </select>
                </label>
              </div>
            </div>
          </details>

          <h3 className="mt-4 mb-2 text-base font-semibold text-white">🧰 Coping Methods</h3>
          <div className="mb-4 flex flex-wrap gap-2">
            {copingOptions.map((item) => (
              <button
                key={item}
                onClick={() => toggleCoping(item)}
                className={`rounded-full border px-3 py-1.5 text-xs transition ${coping.includes(item) ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200' : 'border-slate-700 text-slate-300 hover:border-emerald-500 hover:text-white'}`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="mb-4 rounded-xl border border-white/10 bg-black/20 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">Review your context</p>
            <p className="mt-2 text-sm text-slate-200">
              <strong>{name || 'Student'}</strong> | Class: <strong>{studentClass || 'N/A'}</strong>
              {mainConcern ? <> | Concern: <strong>{mainConcern}</strong></> : null}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Detected emotions: {detectedEmotions.length > 0 ? detectedEmotions.join(', ') : 'None yet'}
            </p>
          </div>

          <button onClick={getGuidance} disabled={loading} className="w-full rounded-xl bg-linear-to-r from-cyan-500 to-indigo-500 py-3 font-semibold text-white transition hover:opacity-90 disabled:opacity-50">
            {loading ? 'Generating guidance...' : '💬 Get My Guidance'}
          </button>

          {report && (
            <div className="mt-6">
              <h2 className="mb-3 text-lg font-bold text-cyan-300">🧑‍🏫 Your Personal Guidance</h2>
              <div className="rounded-xl border border-white/10 bg-black/20 p-4">
                <MarkdownRenderer content={report} />
              </div>

              <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 flex items-start gap-3">
                <span className="text-xl">⚠️</span>
                <div>
                  <strong className="block mb-1 text-amber-300">Important Disclaimer</strong>
                  <span className="text-sm text-amber-200/90">
                    This is AI-generated guidance for informational and educational purposes only.
                    It is <strong>not a substitute</strong> for professional mental health care.
                    If you&apos;re experiencing distress or need support, please consult a licensed therapist,
                    counselor, or mental health professional.
                  </span>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-4">
                <p className="text-sm font-semibold text-white">Was this helpful?</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button onClick={() => setFeedback('yes')} className={`rounded-lg px-3 py-1.5 text-sm ${feedback === 'yes' ? 'bg-emerald-500/30 text-emerald-200 border border-emerald-400/40' : 'border border-slate-700 text-slate-300 hover:text-white'}`}>Yes</button>
                  <button onClick={() => setFeedback('partly')} className={`rounded-lg px-3 py-1.5 text-sm ${feedback === 'partly' ? 'bg-amber-500/30 text-amber-200 border border-amber-400/40' : 'border border-slate-700 text-slate-300 hover:text-white'}`}>Partly</button>
                  <button onClick={() => setFeedback('no')} className={`rounded-lg px-3 py-1.5 text-sm ${feedback === 'no' ? 'bg-rose-500/30 text-rose-200 border border-rose-400/40' : 'border border-slate-700 text-slate-300 hover:text-white'}`}>No</button>
                </div>

                {(feedback === 'partly' || feedback === 'no') && (
                  <div className="mt-3">
                    <textarea
                      value={followupNote}
                      onChange={(e) => setFollowupNote(e.target.value)}
                      placeholder="Tell us what felt inaccurate or missing, so we can refine your guidance..."
                      className="w-full min-h-22.5 rounded-xl border border-slate-700 bg-slate-800/50 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                    <button onClick={handleRefine} disabled={refining} className="mt-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                      {refining ? 'Refining...' : 'Refine Guidance'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="mt-10 border-t border-white/10 pt-6">
          <p className="text-center text-[11px] tracking-[0.18em] text-slate-500 uppercase">
            Crafted by
          </p>
          <p className="mt-2 text-center text-sm font-semibold text-slate-100">
            Jasnoor Kaur
            <span className="mx-2 text-cyan-300">×</span>
            <span className="bg-linear-to-r from-cyan-300 to-indigo-300 bg-clip-text text-transparent">InBharat.ai</span>
          </p>
        </div>
      </div>
    </div>
  )
}
