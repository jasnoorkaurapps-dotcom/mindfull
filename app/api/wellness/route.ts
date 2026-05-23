import { NextRequest, NextResponse } from 'next/server'
import { getAIResponse } from '@/lib/ai/openai'

function buildFallbackGuidance(input: {
  concern: string
  emotions: string[]
  copingTools: string[]
  refinementNote?: string
}) {
  const topEmotions = input.emotions.length > 0 ? input.emotions.slice(0, 2).join(', ') : 'stress and uncertainty'
  const chosenTools = input.copingTools.length > 0 ? input.copingTools.join(', ') : 'none yet'
  const concern = input.concern || 'general wellbeing'

  return `## Top Concerns Detected
- Primary concern: **${concern}**
- Current emotional pattern: **${topEmotions}**

## What This Suggests (Non-Clinical)
You may be under short-term emotional load and need a steadier daily reset routine.
${input.refinementNote ? `You also said the previous response missed: **${input.refinementNote}**.` : ''}

## What To Do Today (3 Actions)
- Take a **5-minute breathing reset**: inhale 4s, hold 4s, exhale 6s, repeat 8 rounds.
- Do a **small win task** for 15 minutes (one chapter, one checklist item).
- Message **one trusted person** and share one sentence about how you feel.

## What To Do This Week
- Set one fixed sleep window for at least 5 days.
- Use a daily check-in note with mood 1-10 and one gratitude item.
- Keep one coping tool from your list active each day: **${chosenTools}**.

## When To Seek Professional Help
- If low mood, anxiety, panic, or sleep disruption continues for more than 2 weeks.
- If daily functioning drops significantly at school/home.
- If you have thoughts of self-harm, seek immediate emergency or crisis support.

## Support Resources
- Your school/university counseling center.
- Local peer support or wellbeing mentor services.

You are not behind. You are building stability one step at a time.`
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const userBackground = body.user_background ?? {
      name: body.name ?? 'Student',
      email: body.email ?? 'N/A',
      class: body.class ?? body.major ?? 'N/A',
      major: body.major ?? body.class ?? 'N/A',
      year: body.year ?? 'N/A',
    }
    const userState = body.user_state ?? body.query ?? ''
    const detectedEmotions = body.detected_emotions ?? []
    const mainConcern = body.main_concern ?? ''
    const refinementNote = body.refinement_note ?? ''
    const previousResponse = body.previous_response ?? ''
    const metrics = body.metrics ?? {
      ...(body.anxiety != null && { anxiety: body.anxiety }),
      ...(body.depression != null && { depression: body.depression }),
      ...(body.stress != null && { stress: body.stress }),
      ...(body.homesickness != null && { homesickness: body.homesickness }),
      ...(body.sleep != null && { sleep: body.sleep }),
      ...(body.social != null && { social: body.social }),
    }
    const copingTools = body.coping_tools ?? body.coping ?? []

    const context = {
      user_background: typeof userBackground === 'object'
        ? userBackground
        : { name: 'Student', email: 'N/A', class: 'N/A', major: 'N/A', year: 'N/A' },
      user_state: String(userState),
      detected_emotions: Array.isArray(detectedEmotions) ? detectedEmotions : [],
      main_concern: String(mainConcern),
      refinement_note: String(refinementNote),
      previous_response: String(previousResponse),
      metrics: typeof metrics === 'object' ? metrics : {},
      coping_tools: Array.isArray(copingTools) ? copingTools : [],
    }

    if (!process.env.OPENAI_API_KEY) {
      const fallback = buildFallbackGuidance({
        concern: context.main_concern,
        emotions: context.detected_emotions,
        copingTools: context.coping_tools,
        refinementNote: context.refinement_note,
      })
      return NextResponse.json({ response: fallback, source: 'fallback' })
    }

    const prompt = `
You are an experienced university wellness mentor with 20 years of experience.
Write a warm, supportive response tailored to the student below.
Return response in Markdown ONLY with these exact headings:
## Top Concerns Detected
## What This Suggests (Non-Clinical)
## What To Do Today (3 Actions)
## What To Do This Week
## When To Seek Professional Help
## Support Resources

Requirements:
- Keep language practical, concise, and student-friendly.
- Do not diagnose or use clinical labels.
- Include actions that are measurable and realistic.
- If refinement feedback is provided, directly address those gaps.

Keep it non-judgmental, practical, and concise. Avoid medical diagnoses. Use friendly second-person voice.

Student Profile: ${String((context.user_background as Record<string, unknown>).name ?? 'Student')} | ${String((context.user_background as Record<string, unknown>).email ?? 'N/A')} | Class: ${String((context.user_background as Record<string, unknown>).class ?? 'N/A')}
Academic Context: ${context.user_background.major} major, ${context.user_background.year} year
Main Concern: ${context.main_concern || 'Not explicitly selected'}
Current State: ${context.user_state}
Detected Emotions: ${context.detected_emotions.join(', ')}
Assessment Metrics: ${JSON.stringify(context.metrics)}
Current Coping Tools: ${context.coping_tools.join(', ')}
Previous Response: ${context.previous_response || 'N/A'}
Refinement Feedback From Student: ${context.refinement_note || 'None'}
`

    let response: string
    try {
      response = await getAIResponse(prompt, undefined, undefined, 'gpt-4.1-mini', 700, 0.45)
    } catch (aiError) {
      console.error('Wellness AI generation failed, using fallback:', aiError)
      response = buildFallbackGuidance({
        concern: context.main_concern,
        emotions: context.detected_emotions,
        copingTools: context.coping_tools,
        refinementNote: context.refinement_note,
      })
    }

    return NextResponse.json({ response: response.trim() })
  } catch (error) {
    console.error('Wellness API error:', error)
    return NextResponse.json({ error: 'Failed to generate guidance' }, { status: 500 })
  }
}
