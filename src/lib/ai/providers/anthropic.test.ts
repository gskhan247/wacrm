import { afterEach, describe, expect, it, vi } from 'vitest'
import { generateAnthropic, usesLowEffort } from './anthropic'

describe('usesLowEffort', () => {
  it('is true for Claude 5 models only', () => {
    expect(usesLowEffort('claude-haiku-5-5')).toBe(true)
    expect(usesLowEffort('claude-sonnet-5-6')).toBe(true)
    expect(usesLowEffort('claude-haiku-4-5-20251001')).toBe(false)
    expect(usesLowEffort('claude-haiku-4-5')).toBe(false)
  })
})

describe('generateAnthropic request body', () => {
  afterEach(() => vi.restoreAllMocks())

  function mockFetch() {
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          content: [
            { type: 'thinking', thinking: '' },
            { type: 'text', text: 'Hello' },
          ],
          usage: { input_tokens: 10, output_tokens: 5 },
        }),
        { status: 200 },
      ),
    )
    return spy
  }

  const base = {
    apiKey: 'k',
    systemPrompt: 's',
    messages: [{ role: 'user' as const, content: 'hi' }],
    timeoutMs: 1000,
  }

  it('sends low effort and no sampling params for Haiku 5.5, and skips thinking blocks', async () => {
    const spy = mockFetch()
    const out = await generateAnthropic({ ...base, model: 'claude-haiku-5-5' })
    const body = JSON.parse(spy.mock.calls[0][1]!.body as string)
    expect(body.output_config).toEqual({ effort: 'low' })
    expect(body.temperature).toBeUndefined()
    expect(out.text).toBe('Hello')
  })

  it('omits output_config for Haiku 4.5', async () => {
    const spy = mockFetch()
    await generateAnthropic({ ...base, model: 'claude-haiku-4-5-20251001' })
    const body = JSON.parse(spy.mock.calls[0][1]!.body as string)
    expect(body.output_config).toBeUndefined()
  })
})
