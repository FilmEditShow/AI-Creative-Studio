
import { GoogleGenAI } from '@google/genai'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const message = req.body?.message

  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'اكتب طلبك الأول.' })
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: 'Gemini key missing' })
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    })

    const result = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: message.trim()
    })

    return res.status(200).json({
      assistant: 'AI Creative Studio',
      reply: result.text || 'لم يصل رد.',
      mode: 'gemini'
    })
  } catch (error) {
    console.error('Gemini diagnostic:', {
      status: error.status,
      code: error.code,
      message: error.message
    })

    return res.status(500).json({
      error: 'تعذر الاتصال بـ Gemini. راجع سجلات Vercel.'
    })
  }
}
