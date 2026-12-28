
import { useState, useRef } from 'react'
import {
  Plus,
  Send,
  Mic,
  Paperclip,
  Sparkles,
  LoaderCircle
} from 'lucide-react'
import './App.css'

function detectType(text) {
  const value = text.toLowerCase()

  if (/فيديو|video|اعمل فيديو|أنشئ فيديو/.test(value))
    return '🎬 إنشاء فيديو'

  if (/حرك|تحريك|animate|animation/.test(value))
    return '🎞️ تحريك صورة'

  if (/صورة|صور|image|picture|ارسم/.test(value))
    return '🖼️ إنشاء صورة'

  if (/سكريبت|سيناريو|script|اكتب/.test(value))
    return '✍️ كتابة سكريبت'

  return '✨ طلب إبداعي'
}

function App() {
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(false)
  const fileRef = useRef(null)
  const bottomRef = useRef(null)

  async function sendMessage() {
    if ((!text.trim() && files.length === 0) || loading) return

    const request = text.trim()

    const userMessage = {
      id: Date.now(),
      role: 'user',
      text: request,
      files: [...files],
      type: detectType(request)
    }

    setMessages(prev => [...prev, userMessage])
    setText('')
    setFiles([])
    setLoading(true)

    try {
      if (!request) {
        throw new Error('اكتب وصفًا نصيًا للطلب حتى يمكن إرساله.')
      }

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: request
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'حدث خطأ أثناء الاتصال.')
      }

      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          text: data.reply || 'لم يصل رد من الخادم.'
        }
      ])

    } catch (error) {
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          text: `تعذر إكمال الطلب: ${error.message}`
        }
      ])
    } finally {
      setLoading(false)
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({
          behavior: 'smooth'
        })
      }, 100)
    }
  }

  function handleFiles(event) {
    const selected = Array.from(event.target.files || [])

    setFiles(prev => [
      ...prev,
      ...selected.map(file => file.name)
    ])

    event.target.value = ''
  }

  return (
    <main className="app">
      <header className="topbar">
        <div className="brand">
          <img src="/watermark.png" alt="Logo" />
          <span>AI Creative Studio</span>
        </div>

        <span className="status">
          Creative Workspace
        </span>
      </header>

      <section className="chat">
        {messages.length === 0 ? (
          <div className="welcome">
            <div className="sparkle">
              <Sparkles size={28} />
            </div>

            <h1>What can I create for you?</h1>
            <p>اكتب فكرتك وابدأ في إنشاء محتواك الإبداعي</p>
          </div>
        ) : (
          <div className="messages">
            {messages.map(message => (
              <div
                className={`message ${message.role}`}
                key={message.id}
              >
                <div className="message-author">
                  {message.role === 'user'
                    ? 'أنت'
                    : 'AI Creative Studio'}
                </div>

                {message.text && <p>{message.text}</p>}

                {message.type && (
                  <div className="request-type">
                    {message.type}
                  </div>
                )}

                {message.files?.length > 0 && (
                  <div className="file-list">
                    {message.files.map((file, index) => (
                      <span key={index}>
                        <Paperclip size={14} /> {file}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="message assistant loading-message">
                <LoaderCircle className="loading-icon" size={18} />
                جاري معالجة طلبك...
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        )}
      </section>

      <footer className="composer-area">
        {files.length > 0 && (
          <div className="selected-files">
            {files.map((file, index) => (
              <span key={index}>{file}</span>
            ))}
          </div>
        )}

        <div className="composer">
          <button
            className="icon-btn"
            onClick={() => fileRef.current?.click()}
            title="Attach files"
            disabled={loading}
          >
            <Plus size={22} />
          </button>

          <input
            ref={fileRef}
            type="file"
            multiple
            accept="image/*,video/*,audio/*,.pdf,.txt,.doc,.docx"
            hidden
            onChange={handleFiles}
          />

          <textarea
            value={text}
            onChange={event => setText(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                sendMessage()
              }
            }}
            placeholder="اكتب فكرتك هنا..."
            rows={1}
            disabled={loading}
          />

          <button className="icon-btn" title="Voice input" disabled>
            <Mic size={20} />
          </button>

          <button
            className="send-btn"
            onClick={sendMessage}
            title="Send"
            disabled={loading || (!text.trim() && files.length === 0)}
          >
            {loading
              ? <LoaderCircle className="loading-icon" size={19} />
              : <Send size={19} />
            }
          </button>
        </div>

        <p className="disclaimer">
          AI Creative Studio — مساعدك الإبداعي.
        </p>
      </footer>
    </main>
  )
}

export default App
