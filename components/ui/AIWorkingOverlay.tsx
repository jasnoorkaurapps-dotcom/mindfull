'use client'

import { useState, useEffect, useRef, useCallback } from 'react'

export type ModuleType = 'money-matters' | 'campus-quest' | 'profile-pro' | 'work-settle' | 'visa-ready' | 'essay-doc' | 'study-tools' | 'wellness' | 'diagnostic'

interface AIWorkingOverlayProps {
  isVisible: boolean
  moduleType: ModuleType
  message?: string
}

const MODULE_CONTENT = {
  'money-matters': {
    icon: '💰',
    title: 'Finding Your Perfect Scholarships...',
    facts: [
      '🎓 Over $20 billion in scholarships go unused every year!',
      '💡 International students have access to over 1,000 unique scholarships.',
      '📊 The average scholarship covers 50-75% of tuition costs.',
      '🌍 Top destinations: USA, Australia, Canada, and UK.',
      '✨ Your profile strength determines scholarship eligibility.',
      '🎯 Applying early increases scholarship chances by 40%.',
      '💼 Work-study programs can help fund your education.',
      '🏆 Merit-based scholarships value academics and skills.',
    ],
    tips: [
      '💬 Always tailor your scholarship essays to each opportunity!',
      '🔍 Check scholarship deadlines 3 months in advance.',
      '📝 Document all your achievements and awards.',
      '🌟 Strong test scores unlock more scholarship options.',
    ],
    steps: [
      'Scanning global scholarship databases',
      'Matching your profile to eligibility criteria',
      'Analyzing financial aid opportunities',
      'Ranking scholarships by fit score',
      'Preparing your personalized report',
    ],
  },
  'campus-quest': {
    icon: '🎓',
    title: 'Discovering Your Perfect University...',
    facts: [
      '🏫 There are over 30,000 universities worldwide!',
      '⭐ QS World Rankings evaluate 1,400+ institutions annually.',
      '🌐 Study abroad can boost your career prospects by 50%.',
      '📚 Top universities focus on research and innovation.',
      '🎯 University fit matters more than rankings.',
      '💼 Alumni networks from top schools create lifelong opportunities.',
      '🏆 Campus culture and community are crucial factors.',
      '🔬 Research opportunities enhance your academic journey.',
    ],
    tips: [
      '🎯 Check campus culture and student life before applying!',
      '📍 Consider location, cost, and program reputation.',
      '🤝 Connect with current students for insights.',
      '📊 Compare multiple universities for your profile.',
    ],
    steps: [
      'Searching global university databases',
      'Analyzing QS & NIRF rankings',
      'Matching programs to your profile',
      'Evaluating admission requirements',
      'Computing Dream / Target / Safe tiers',
      'Generating personalized recommendations',
    ],
  },
  'profile-pro': {
    icon: '👤',
    title: 'Building Your Perfect Profile...',
    facts: [
      '📊 A strong profile boosts acceptance rates by 60%!',
      '✨ Universities evaluate applications holistically.',
      '🎯 Extracurriculars matter as much as academics.',
      '💡 Leadership experience sets you apart.',
      '🏆 Unique stories create memorable applications.',
      '🌟 Your personal statement is your superpower.',
      '📈 Career goals should align with university programs.',
      '🎭 Authenticity resonates more than perfection.',
    ],
    tips: [
      '✍️ Show, don\'t tell—use specific examples!',
      '🌟 Highlight what makes YOU unique.',
      '💪 Balance academics with meaningful activities.',
      '📚 Invest time in quality recommendations.',
    ],
    steps: [
      'Analyzing your academic strengths',
      'Evaluating extracurricular impact',
      'Identifying profile gaps',
      'Benchmarking against successful applicants',
      'Crafting improvement strategies',
    ],
  },
  'work-settle': {
    icon: '💼',
    title: 'Charting Your Career & Settlement Path...',
    facts: [
      '🌍 180+ countries offer skilled migration programs!',
      '💼 Career planning increases job placement by 70%.',
      '🏆 Tech and healthcare roles are in high demand.',
      '📈 Salary growth averages 30% in first 3 years abroad.',
      '🤝 Professional networks lead to 80% of job opportunities.',
      '🌟 PR pathways vary by country and profession.',
      '💪 Building skills early opens more migration options.',
      '🎯 Career longevity requires continuous upskilling.',
    ],
    tips: [
      '💼 Build a strong professional network early!',
      '📊 Track your skills and certifications.',
      '🌐 Stay updated on immigration policy changes.',
      '🚀 Plan 5-year career milestones.',
    ],
    steps: [
      'Analyzing immigration policies',
      'Matching skills to job markets',
      'Evaluating PR pathways',
      'Computing settlement scores',
      'Building your career roadmap',
    ],
  },
  'visa-ready': {
    icon: '🛂',
    title: 'Preparing Your Visa Success...',
    facts: [
      '📋 Visa approval rates are 85%+ with proper preparation!',
      '🎯 Document organization is key to success.',
      '💰 Financial proof is the most critical element.',
      '📝 Mock interviews boost confidence by 90%.',
      '🌍 Different countries have different visa requirements.',
      '⏰ Start visa prep 3-4 months before your start date.',
      '📊 Interview success depends on visa knowledge.',
      '✨ Authentic responses always trump memorized ones.',
    ],
    tips: [
      '📚 Know your financial documents inside-out!',
      '🎙️ Practice speaking about your goals naturally.',
      '📋 Organize documents chronologically.',
      '✨ Be honest and confident in interviews.',
    ],
    steps: [
      'Reviewing visa requirements',
      'Checking document completeness',
      'Analyzing financial eligibility',
      'Preparing interview scenarios',
      'Generating your visa readiness report',
    ],
  },
  'essay-doc': {
    icon: '✍️',
    title: 'Crafting Your Compelling Essays...',
    facts: [
      '📝 Essays are read in 2-3 minutes—make them count!',
      '✨ Authentic storytelling wins over clichés.',
      '🎯 Your story should be memorable and unique.',
      '💡 Strong essays increase acceptance chances by 40%.',
      '🌟 Personal narratives create emotional connections.',
      '📊 Editing and revision are absolutely essential.',
      '🔍 Grammar and clarity matter significantly.',
      '💬 Voice and tone should feel natural and genuine.',
    ],
    tips: [
      '✏️ Show your personality, not perfection!',
      '🎯 Answer the question—don\'t dodge it.',
      '📖 Read your essay aloud to catch issues.',
      '👥 Get multiple perspectives on your draft.',
    ],
    steps: [
      'Analyzing prompt requirements',
      'Structuring your narrative arc',
      'Enhancing vocabulary and flow',
      'Checking grammar and coherence',
      'Polishing final draft',
    ],
  },
  'study-tools': {
    icon: '📚',
    title: 'Unlocking Your Study Success...',
    facts: [
      '🧠 Active learning increases retention by 65%!',
      '📊 Spaced repetition is more effective than cramming.',
      '🎯 Study groups improve understanding by 50%.',
      '⏰ The Pomodoro technique boosts productivity.',
      '💡 Teaching others deepens your own understanding.',
      '🌟 Sleep is crucial for memory consolidation.',
      '📱 Digital tools enhance focused learning.',
      '🏆 Consistent study habits beat last-minute rushes.',
    ],
    tips: [
      '⏱️ Study in 25-minute focused blocks!',
      '🎯 Create a distraction-free study space.',
      '📝 Take handwritten notes for better retention.',
      '💪 Review material within 24 hours of learning.',
    ],
    steps: [
      'Analyzing your study material',
      'Generating flashcards and summaries',
      'Identifying key concepts',
      'Creating practice questions',
      'Building your study plan',
    ],
  },
  diagnostic: {
    icon: '🧭',
    title: 'Analyzing Your Strengths...',
    facts: [
      '🧠 Psychometric tests reveal patterns in interests and values.',
      '🎯 Holland codes map your strengths to career families.',
      '📊 Reliable assessments use consistent scoring logic.',
      '🔍 Clear insights can shorten career exploration time.',
      '🧩 Personality traits help match work environments.',
      '📚 Cognitive scores guide study and prep strategies.',
      '🌟 Balanced profiles often fit multiple pathways.',
      '✅ Actionable results beat generic advice every time.',
    ],
    tips: [
      '📝 Answer honestly for best-fit results.',
      '🎯 Use insights to guide your next 3-month plan.',
      '📚 Pair results with skill-building goals.',
      '💬 Review results with a mentor if possible.',
    ],
    steps: [
      'Processing your responses',
      'Computing personality dimensions',
      'Mapping career compatibility',
      'Analyzing strengths & growth areas',
      'Generating your diagnostic report',
    ],
  },
  wellness: {
    icon: '🧘',
    title: 'Nurturing Your Well-Being...',
    facts: [
      '🧠 Meditation reduces stress by 40%!',
      '😴 Good sleep improves learning by 30%.',
      '🏃 Regular exercise boosts mood and focus.',
      '🤝 Social connections enhance overall wellness.',
      '💪 Mental health is as important as physical health.',
      '🌟 Mindfulness practices improve anxiety management.',
      '⚖️ Work-life balance prevents burnout.',
      '🎯 Self-care is not selfish—it\'s essential.',
    ],
    tips: [
      '🧘 Start with 5-minute daily meditation!',
      '💪 Exercise for at least 30 minutes daily.',
      '😴 Maintain consistent sleep schedules.',
      '🤝 Reach out to friends and support systems.',
    ],
    steps: [
      'Assessing your wellness profile',
      'Analyzing stress and coping patterns',
      'Identifying areas for improvement',
      'Building personalized strategies',
      'Creating your wellness action plan',
    ],
  },
}

export default function AIWorkingOverlay({ isVisible, moduleType, message }: AIWorkingOverlayProps) {
  const [factIndex, setFactIndex] = useState(0)
  const [tipIndex, setTipIndex] = useState(0)
  const [stepIndex, setStepIndex] = useState(0)
  const [factFade, setFactFade] = useState(true)
  const [tipFade, setTipFade] = useState(true)
  const [typedText, setTypedText] = useState('')
  const [progress, setProgress] = useState(0)
  const typewriterRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const content = MODULE_CONTENT[moduleType] || MODULE_CONTENT['campus-quest']

  // Cycle facts every 4 seconds with fade
  useEffect(() => {
    if (!isVisible) return
    setFactIndex(0)
    setFactFade(true)
    const interval = setInterval(() => {
      setFactFade(false)
      setTimeout(() => {
        setFactIndex(prev => (prev + 1) % content.facts.length)
        setFactFade(true)
      }, 300)
    }, 4000)
    return () => clearInterval(interval)
  }, [isVisible, content.facts.length])

  // Cycle tips every 6 seconds with fade
  useEffect(() => {
    if (!isVisible) return
    setTipIndex(0)
    setTipFade(true)
    const interval = setInterval(() => {
      setTipFade(false)
      setTimeout(() => {
        setTipIndex(prev => (prev + 1) % content.tips.length)
        setTipFade(true)
      }, 300)
    }, 6000)
    return () => clearInterval(interval)
  }, [isVisible, content.tips.length])

  // Typewriter effect for processing steps
  const typeText = useCallback((text: string, onDone: () => void) => {
    setTypedText('')
    let i = 0
    const tick = () => {
      if (i <= text.length) {
        setTypedText(text.slice(0, i))
        i++
        typewriterRef.current = setTimeout(tick, 30 + Math.random() * 25)
      } else {
        onDone()
      }
    }
    tick()
  }, [])

  // Cycle processing steps with typewriter
  useEffect(() => {
    if (!isVisible) return
    setStepIndex(0)
    setProgress(0)

    let currentStep = 0
    const totalSteps = content.steps.length

    const runStep = () => {
      if (currentStep >= totalSteps) {
        currentStep = 0 // loop
      }
      setStepIndex(currentStep)
      setProgress(((currentStep + 1) / totalSteps) * 100)
      typeText(content.steps[currentStep], () => {
        currentStep++
        setTimeout(runStep, 1800)
      })
    }

    // Start after a small delay
    const timer = setTimeout(runStep, 500)

    return () => {
      clearTimeout(timer)
      if (typewriterRef.current) clearTimeout(typewriterRef.current)
    }
  }, [isVisible, content.steps, typeText])

  if (!isVisible) return null

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="max-w-md w-full rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border border-indigo-500/30 overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-3 shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-3xl animate-bounce">{content.icon}</span>
            <h2 className="text-lg font-bold text-white leading-tight">{content.title}</h2>
          </div>
          {message && (
            <p className="text-sm text-indigo-100 font-medium">{message}</p>
          )}
        </div>

        {/* Main Content */}
        <div className="p-4 space-y-3 overflow-y-auto flex-1 min-h-0">
          
          {/* AI Thinking Animation */}
          <div className="flex justify-center">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-4 border-indigo-500/30 border-t-indigo-500 animate-spin" style={{ animationDuration: '3s' }} />
              <div className="absolute inset-2 rounded-full border-2 border-purple-500/40 border-t-purple-500 animate-spin" style={{ animationDuration: '2s', animationDirection: 'reverse' }} />
              <div className="absolute inset-3 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 opacity-70 animate-pulse" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl animate-pulse">🤖</span>
              </div>
            </div>
          </div>

          {/* Processing Steps with Typewriter */}
          <div className="bg-slate-800/60 rounded-lg border border-slate-700 p-3">
            <div className="flex items-center gap-2 mb-2">
              <div className="flex gap-1">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
              </div>
              <span className="text-[10px] text-slate-500 font-mono ml-1">ai-engine</span>
            </div>
            <div className="font-mono text-sm space-y-1">
              {content.steps.slice(0, stepIndex).map((step, i) => (
                <div key={i} className="flex items-center gap-2 text-green-400/70">
                  <span className="text-green-500">✓</span>
                  <span className="text-xs">{step}</span>
                </div>
              ))}
              <div className="flex items-center gap-2 text-cyan-300">
                <span className="inline-block w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                <span className="text-xs">{typedText}<span className="animate-pulse text-cyan-500">▊</span></span>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <p className="text-xs text-slate-400">Step {stepIndex + 1} of {content.steps.length}</p>
              <p className="text-xs text-indigo-400 font-medium">{Math.round(progress)}%</p>
            </div>
            <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 rounded-full transition-all duration-700 ease-out"
                style={{ width: `${Math.max(progress, 5)}%` }}
              />
            </div>
          </div>

          {/* Fact Display - Cycling */}
          <div
            className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-lg p-3 transition-opacity duration-300"
            style={{ opacity: factFade ? 1 : 0 }}
          >
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              📌 <strong>Did you know?</strong> {content.facts[factIndex]}
            </p>
          </div>

          {/* Pro Tip Display - Cycling */}
          <div
            className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 rounded-lg p-3 transition-opacity duration-300"
            style={{ opacity: tipFade ? 1 : 0 }}
          >
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              💡 <strong>Pro Tip:</strong> {content.tips[tipIndex]}
            </p>
          </div>

          {/* Motivational Message */}
          <div className="text-center">
            <p className="text-[11px] text-slate-400 italic">
              ✨ Our AI is working hard to find the perfect options for you...
            </p>
          </div>
        </div>

        {/* Footer Animation */}
        <div className="px-5 py-2.5 bg-slate-800/50 border-t border-slate-700 flex justify-center gap-2 shrink-0">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
              style={{
                animation: 'bounce 1.4s infinite',
                animationDelay: `${i * 0.15}s`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
