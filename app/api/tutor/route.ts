import { NextRequest } from 'next/server'
import { streamText, Output } from 'ai'
import { safe, signed, allow } from '@/lib/auth'
import { requestSchema, validateReply, usableGerman, prompt } from '@/lib/tutor'
export const maxDuration = 60
const model = 'nvidia/nemotron-3.5-lightning-free'
async function free() {
  if (!process.env.VERCEL && !process.env.AI_GATEWAY_API_KEY) return false
  try {
    const res = await fetch('https://ai-gateway.vercel.sh/v1/models', {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    })
    const list = await res.json()
    const price = list.data.find((m: { id: string }) => m.id === model)?.pricing
    return price?.input === '0' && price?.output === '0'
  } catch {
    return false
  }
}
export async function POST(req: NextRequest) {
  if (!safe(req) || !signed(req)) return new Response(null, { status: 401 })
  if (!allow('tutor', 12) || !allow('daily', 250, 86400000)) return new Response(null, { status: 429 })
  if (Number(req.headers.get('content-length')) > 32000) return new Response(null, { status: 413 })
  const parsed = requestSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success || parsed.data.history.at(-1)?.role !== 'user')
    return new Response(null, { status: 400 })
  if (!(await free())) return new Response(null, { status: 503 })
  const data = parsed.data
  return new Response(
    new ReadableStream({
      async start(c) {
        const emit = (v: unknown) => c.enqueue(new TextEncoder().encode(JSON.stringify(v) + '\n'))
        try {
          const result = streamText({
            model,
            system: prompt(data),
            messages: data.history,
            output: Output.json(),
            reasoning: 'none',
            maxOutputTokens: 600,
            maxRetries: 0,
            abortSignal: AbortSignal.any([req.signal, AbortSignal.timeout(24000)]),
            onError: ({ error }) => {
              console.warn('Tutor provider unavailable', error instanceof Error ? error.name : 'unknown')
            },
          })
          let prev = ''
          for await (const chunk of result.partialOutputStream) {
            if (
              chunk &&
              typeof chunk === 'object' &&
              'de' in chunk &&
              typeof chunk.de === 'string' &&
              chunk.de &&
              chunk.de !== prev &&
              usableGerman(data, chunk.de)
            ) {
              prev = chunk.de
              emit({ partial: prev })
            }
          }
          const answer = validateReply(await result.output, data)
          emit({ answer, tokens: (await result.usage).totalTokens ?? 0 })
        } catch (err) {
          console.warn('Tutor stream incomplete', err instanceof Error ? err.name : 'unknown')
          emit({ error: true })
        } finally {
          c.close()
        }
      },
    }),
    {
      headers: {
        'Content-Type': 'application/x-ndjson',
        'Cache-Control': 'private, no-store',
        'X-Accel-Buffering': 'no',
      },
    },
  )
}
