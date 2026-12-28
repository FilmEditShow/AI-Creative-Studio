
import { GoogleGenAI } from '@google/genai'
import { createClient } from '@supabase/supabase-js'

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms))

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

    let result
    let lastError

    // إعادة المحاولة عند الضغط المؤقت على Gemini
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        result = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: message.trim()
        })
        break
      } catch (error) {
        lastError = error

        const status = error.status || error.code

        if (status !== 503 && status !== 429) {
          throw error
        }

        if (attempt === 3) {
          throw error
        }

        await wait(attempt * 1500)
      }
    }

    if (!result) {
      throw lastError || new Error('Gemini did not return a result')
    }

    const reply = result.text || 'لم يصل رد.'
    let saved = false

    // حفظ السؤال والإجابة في Supabase
    if (
      process.env.SUPABASE_URL &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
    ) {
      try {
        const supabase = createClient(
          process.env.SUPABASE_URL,
          process.env.SUPABASE_SERVICE_ROLE_KEY
        )

        const { error } = await supabase
          .from('ai_knowledge')
          .insert({
            question: message.trim(),
            answer: reply,
            source: 'gemini'
          })

        if (error) {
          console.error('Supabase save error:', error.message)
        } else {
          saved = true
        }
      } catch (dbError) {
        console.error('Supabase connection error:', dbError.message)
      }
    }

    return res.status(200).json({
      assistant: 'AI Creative Studio',
      reply,
      mode: 'gemini',
      saved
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
