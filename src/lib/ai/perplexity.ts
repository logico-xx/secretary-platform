interface PerplexityResponse {
  rawText: string
  citations: string[]
}

export async function searchWithPerplexity(
  query: string,
): Promise<PerplexityResponse> {
  const res = await fetch('https://api.perplexity.ai/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.PERPLEXITY_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'sonar-pro',
      messages: [
        {
          role: 'system',
          content: '最新の情報を重視して、正確で詳細な情報を提供してください。',
        },
        { role: 'user', content: query },
      ],
      max_tokens: 4096,
      temperature: 0.2,
      search_recency_filter: 'month',
      return_citations: true,
    }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Perplexity API error ${res.status}: ${text}`)
  }

  const data = await res.json()
  return {
    rawText: data.choices?.[0]?.message?.content ?? '',
    citations: (data.citations ?? []) as string[],
  }
}
