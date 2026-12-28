
const express = require('express')
const cors = require('cors')
const path = require('path')
const dotenv = require('dotenv')

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))

const distPath = path.join(__dirname, '..', 'dist')

function createScript(topic) {
  return `🎬 سكريبت فيديو: ${topic}

🎯 الفكرة:
فيديو إبداعي يشرح موضوع "${topic}" بطريقة مشوقة وسهلة.

🎥 المشهد الأول – المقدمة:
الصورة: لقطة افتتاحية جذابة مرتبطة بالموضوع.
التعليق الصوتي:
"هل فكرت يومًا في ${topic}؟ استعد لاكتشاف الموضوع بطريقة مختلفة!"

🎥 المشهد الثاني – تقديم الفكرة:
الصورة: عرض لقطات توضيحية مناسبة.
التعليق الصوتي:
"دعونا نتعرف على أهم التفاصيل والأفكار المرتبطة بهذا الموضوع."

🎥 المشهد الثالث – التفاصيل:
الصورة: انتقالات بين أمثلة ومعلومات توضيحية.
التعليق الصوتي:
"كل تفصيلة تضيف لنا فهمًا جديدًا، وتساعدنا على رؤية الصورة الكاملة."

🎥 المشهد الرابع – الخاتمة:
الصورة: لقطة ختامية مميزة.
التعليق الصوتي:
"وهكذا وصلنا لنهاية رحلتنا. ما أكثر شيء لفت انتباهك؟"

📝 ملاحظات الإنتاج:
- الأسلوب: سينمائي ومشوق.
- الموسيقى: خلفية مناسبة للموضوع.
- الانتقالات: ناعمة.
- النصوص: واضحة على الشاشة.

⚠️ هذا سكريبت تجريبي قابل للتعديل، وليس فيديو تم إنشاؤه بالفعل.`
}

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    mode: 'demo',
    assistant: 'AI Creative Studio'
  })
})

app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        error: 'اكتب رسالة صحيحة أولاً.'
      })
    }

    const text = message.trim()
    let reply

    if (/سكريبت|سيناريو|script|اكتب.*(فيديو|فيلم)|اكتب لي/i.test(text)) {
      reply = createScript(text)
    } else if (/فيديو|video/i.test(text)) {
      reply =
        '🎬 تم استلام طلب الفيديو!\n\n' +
        'يمكنني مساعدتك في تجهيز فكرة وسيناريو الفيديو، ' +
        'لكن إنشاء ملف فيديو فعلي يحتاج خدمة توليد فيديو.'
    } else if (/صورة|صور|image|ارسم/i.test(text)) {
      reply =
        '🖼️ تم استلام طلب الصورة!\n\n' +
        'إنشاء الصور الفعلي يحتاج ربط خدمة توليد صور.'
    } else {
      reply =
        `مرحباً بك في AI Creative Studio!\n\n` +
        `وصل طلبك: "${text}"\n\n` +
        'جرّب طلب كتابة سكريبت فيديو.'
    }

    res.json({
      assistant: 'AI Creative Studio',
      reply,
      mode: 'demo'
    })

  } catch (error) {
    console.error('Server Error:', error.message)

    res.status(500).json({
      assistant: 'AI Creative Studio',
      error: 'حصل خطأ أثناء معالجة الطلب.'
    })
  }
})

// تقديم ملفات واجهة الموقع
app.use(express.static(distPath))

// إعادة توجيه طلبات الصفحات إلى React
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'))
})

const PORT = process.env.PORT || 3001

app.listen(PORT, '0.0.0.0', () => {
  console.log(`AI Creative Studio running on port ${PORT}`)
})
