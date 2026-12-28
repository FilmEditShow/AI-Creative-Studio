export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const message = req.body?.message

  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'اكتب طلبك الأول.' })
  }

  const text = message.trim()
  let reply = ''

  if (/script|scenario|سيناريو|قصة|اسكربت|سكريبت/i.test(text)) {
    reply = `AI Creative Studio

إليك فكرة مبدئية لطلبك: ${text}

المشهد الأول:
ابدأ بلقطة جذابة تلفت الانتباه، مع موسيقى مناسبة.

المشهد الثاني:
اعرض المشكلة أو الحدث الرئيسي بطريقة واضحة.

المشهد الثالث:
قدّم تطورًا مفاجئًا يحافظ على اهتمام المشاهد.

النهاية:
اختم برسالة قوية تشجع المشاهد على التفاعل.`
  } else if (/video|فيديو|مونتاج/i.test(text)) {
    reply = 'استلمت طلب الفيديو. هذه نسخة تجريبية من المنصة؛ إنشاء الفيديو فعليًا يحتاج إلى خدمة توليد فيديو متصلة.'
  } else if (/image|صورة|صور/i.test(text)) {
    reply = 'استلمت طلب الصورة. هذه نسخة تجريبية من المنصة؛ إنشاء الصور فعليًا يحتاج إلى خدمة توليد صور متصلة.'
  } else {
    reply = `أهلًا بك في AI Creative Studio!

استلمت طلبك:
"${text}"

أنا جاهز لمساعدتك في الأفكار والكتابة والتخطيط الإبداعي.`
  }

  return res.status(200).json({
    assistant: 'AI Creative Studio',
    reply,
    mode: 'demo'
  })
}