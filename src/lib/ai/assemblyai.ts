const ASSEMBLYAI_BASE = 'https://api.assemblyai.com/v2'

export async function uploadAudio(buffer: Buffer): Promise<string> {
  const res = await fetch(`${ASSEMBLYAI_BASE}/upload`, {
    method: 'POST',
    headers: {
      authorization: process.env.ASSEMBLYAI_API_KEY!,
      'content-type': 'application/octet-stream',
    },
    body: buffer as unknown as BodyInit,
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`AssemblyAI upload failed: ${res.status} ${text}`)
  }

  const json = await res.json()
  return json.upload_url as string
}

export async function createTranscript(uploadUrl: string): Promise<string> {
  const res = await fetch(`${ASSEMBLYAI_BASE}/transcript`, {
    method: 'POST',
    headers: {
      authorization: process.env.ASSEMBLYAI_API_KEY!,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      audio_url: uploadUrl,
      language_code: 'ja',
    }),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`AssemblyAI transcript creation failed: ${res.status} ${text}`)
  }

  const json = await res.json()
  return json.id as string
}

export async function getTranscriptStatus(id: string): Promise<{
  status: 'queued' | 'processing' | 'completed' | 'error'
  text: string | null
  error: string | null
}> {
  const res = await fetch(`${ASSEMBLYAI_BASE}/transcript/${id}`, {
    headers: {
      authorization: process.env.ASSEMBLYAI_API_KEY!,
    },
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`AssemblyAI status check failed: ${res.status} ${text}`)
  }

  const json = await res.json()

  return {
    status: json.status as 'queued' | 'processing' | 'completed' | 'error',
    text: (json.text as string | null) ?? null,
    error: (json.error as string | null) ?? null,
  }
}
