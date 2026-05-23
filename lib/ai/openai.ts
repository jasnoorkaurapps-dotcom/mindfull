import OpenAI from 'openai'
import { env } from '@/lib/config/env'

// Custom error types for better error handling
export class AITimeoutError extends Error {
  constructor(message: string = 'AI request timed out') {
    super(message)
    this.name = 'AITimeoutError'
  }
}

export class AIGenerationError extends Error {
  constructor(message: string = 'AI generation failed', public statusCode?: number) {
    super(message)
    this.name = 'AIGenerationError'
  }
}

let _client: OpenAI | null = null

export function getOpenAIClient(): OpenAI {
  if (!_client) {
    _client = new OpenAI({ apiKey: env.OPENAI_API_KEY })
  }
  return _client
}

export async function getAIResponse(
  prompt: string,
  context?: string,
  conversationHistory?: { role: string; content: string }[],
  model: string = 'gpt-4.1-mini',
  maxTokens: number = 2000,
  temperature: number = 0.7,
  timeoutMs: number = 60000
): Promise<string> {
  const client = getOpenAIClient()

  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = []

  if (context) {
    messages.push({ role: 'system', content: context })
  }

  if (conversationHistory) {
    for (const msg of conversationHistory) {
      messages.push({
        role: msg.role as 'user' | 'assistant' | 'system',
        content: msg.content,
      })
    }
  }

  messages.push({ role: 'user', content: prompt })

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await client.chat.completions.create(
      {
        model,
        messages,
        max_tokens: maxTokens,
        temperature,
      },
      { signal: controller.signal }
    )

    clearTimeout(timeoutId)
    const content = response.choices[0]?.message?.content?.trim()
    
    if (!content) {
      throw new AIGenerationError('Empty response from AI')
    }
    
    return content
  } catch (error: unknown) {
    clearTimeout(timeoutId)

    const err = error as { name?: string; status?: number; message?: string }

    if (err?.name === 'AbortError') {
      throw new AITimeoutError(`AI request timed out after ${timeoutMs}ms`)
    }

    if (typeof err?.status === 'number') {
      throw new AIGenerationError(`AI API error: ${err.message}`, err.status)
    }

    throw new AIGenerationError(err?.message || 'Unknown AI error')
  }
}

/**
 * Stream AI response token-by-token. Returns an async iterable of text chunks.
 */
export async function streamAIResponse(
  prompt: string,
  context?: string,
  conversationHistory?: { role: string; content: string }[],
  model: string = 'gpt-4.1-mini',
  maxTokens: number = 4000,
  temperature: number = 0.5,
  timeoutMs: number = 90000
): Promise<ReadableStream<Uint8Array>> {
  const client = getOpenAIClient()

  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = []

  if (context) {
    messages.push({ role: 'system', content: context })
  }

  if (conversationHistory) {
    for (const msg of conversationHistory) {
      messages.push({
        role: msg.role as 'user' | 'assistant' | 'system',
        content: msg.content,
      })
    }
  }

  messages.push({ role: 'user', content: prompt })

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

  const stream = await client.chat.completions.create(
    {
      model,
      messages,
      max_tokens: maxTokens,
      temperature,
      stream: true,
    },
    { signal: controller.signal }
  )

  const encoder = new TextEncoder()

  return new ReadableStream<Uint8Array>({
    async start(ctrl) {
      try {
        for await (const chunk of stream) {
          const text = chunk.choices[0]?.delta?.content || ''
          if (text) {
            ctrl.enqueue(encoder.encode(`data: ${JSON.stringify({ text })}\n\n`))
          }
        }
        ctrl.enqueue(encoder.encode('data: [DONE]\n\n'))
        ctrl.close()
      } catch (error) {
        const err = error as { name?: string }
        if (err?.name === 'AbortError') {
          ctrl.enqueue(encoder.encode(`data: ${JSON.stringify({ error: 'Request timed out' })}\n\n`))
        } else {
          ctrl.enqueue(encoder.encode(`data: ${JSON.stringify({ error: 'Stream failed' })}\n\n`))
        }
        ctrl.close()
      } finally {
        clearTimeout(timeoutId)
      }
    },
  })
}

export async function getAIResponseJSON<T = Record<string, unknown>>(
  prompt: string,
  model: string = 'gpt-4.1-mini',
  maxTokens: number = 2000,
  temperature: number = 0.12,
  timeoutMs: number = 60000
): Promise<T | null> {
  try {
    const raw = await getAIResponse(prompt, undefined, undefined, model, maxTokens, temperature, timeoutMs)

    const jsonStart = raw.indexOf('{')
    const jsonEnd = raw.lastIndexOf('}') + 1
    if (jsonStart !== -1 && jsonEnd > jsonStart) {
      return JSON.parse(raw.substring(jsonStart, jsonEnd)) as T
    }
  } catch (error) {
    // Re-throw timeout and generation errors for proper handling upstream
    if (error instanceof AITimeoutError || error instanceof AIGenerationError) {
      throw error
    }
    // Parse errors return null
  }
  return null
}

/**
 * Get AI response with OpenAI's native response_format: json_object.
 * This ensures the response is always valid JSON (no markdown wrappers).
 * Used by Profile Pro to match old Streamlit's response_format={'type':'json_object'}.
 */
export async function getAIResponseWithJsonFormat<T = Record<string, unknown>>(
  systemPrompt: string,
  userPrompt: string,
  model: string = 'gpt-4.1-mini',
  maxTokens: number = 4000,
  temperature: number = 0.6,
  timeoutMs: number = 90000
): Promise<T> {
  const client = getOpenAIClient()

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const response = await client.chat.completions.create(
      {
        model,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: maxTokens,
        temperature,
      },
      { signal: controller.signal }
    )

    clearTimeout(timeoutId)
    const content = response.choices[0]?.message?.content?.trim()

    if (!content) {
      throw new AIGenerationError('Empty response from AI')
    }

    return JSON.parse(content) as T
  } catch (error: unknown) {
    clearTimeout(timeoutId)
    const err = error as { name?: string; status?: number; message?: string }

    if (err?.name === 'AbortError') {
      throw new AITimeoutError(`AI request timed out after ${timeoutMs}ms`)
    }

    if (typeof err?.status === 'number') {
      throw new AIGenerationError(`AI API error: ${err.message}`, err.status)
    }

    throw new AIGenerationError(err?.message || 'Unknown AI error')
  }
}
