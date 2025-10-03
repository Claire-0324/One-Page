import { useEffect, useRef, useState } from 'react'

export default function Contact(){
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState(null)

  const recaptchaRef = useRef(null)     // 容器 DOM
  const widgetIdRef = useRef(null)      // 保存 widgetId，避免重复渲染

  // 封装一个安全渲染函数：脚本 ready、容器存在、且尚未渲染过时才 render
  const tryRenderRecaptcha = () => {
    if (
      window.__recaptchaReady &&
      window.grecaptcha &&
      recaptchaRef.current &&
      widgetIdRef.current === null
    ) {
      widgetIdRef.current = window.grecaptcha.render(recaptchaRef.current, {
        sitekey: '6Lf53tkrAAAAAMiaiNmvoTrniYtXwuPXBM0wliXd'
      })
    }
  }

  // 1) 组件挂载后，轮询直到脚本 ready 再渲染（避免竞态）
  useEffect(() => {
    let tries = 0
    const timer = setInterval(() => {
      tries++
      tryRenderRecaptcha()
      if (widgetIdRef.current !== null || tries > 50) {
        clearInterval(timer) // 最多等 ~10s（50 * 200ms）
      }
    }, 200)
    return () => clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 2) 可选：在路由二次进入时，如果已渲染过则 reset，保证视觉上总是干净
  useEffect(() => {
    if (window.grecaptcha && widgetIdRef.current !== null) {
      window.grecaptcha.reset(widgetIdRef.current)
    }
  }, [])

  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()

    // 确保已有 widget
    if (!window.grecaptcha || widgetIdRef.current === null) {
      alert('验证码还在加载，请稍后再试')
      tryRenderRecaptcha()
      return
    }

    const token = window.grecaptcha.getResponse(widgetIdRef.current)
    if(!token){
      alert('请先完成人机验证')
      return
    }

    const resp = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, recaptchaToken: token })
    })

    if (resp.ok) {
      setStatus('Thanks! Your message was sent.')
      setForm({ name: '', email: '', message: '' })
      window.grecaptcha.reset(widgetIdRef.current)
    } else {
      const data = await resp.json().catch(() => ({}))
      setStatus(data.error || 'Something went wrong')
      window.grecaptcha.reset(widgetIdRef.current)
    }
  }

  return (
    <section>
      <h2>Contact Us</h2>
      <form onSubmit={submit} className="mt-3">
        <div className="mb-3">
          <label className="form-label">Name</label>
          <input name="name" className="form-control" value={form.name} onChange={onChange} required minLength={2} />
        </div>
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input type="email" name="email" className="form-control" value={form.email} onChange={onChange} required />
        </div>
        <div className="mb-3">
          <label className="form-label">Message</label>
          <textarea name="message" className="form-control" rows="4" value={form.message} onChange={onChange} required minLength={5} />
        </div>

        {/* 让 reCAPTCHA 渲染到这个容器里 */}
        <div ref={recaptchaRef} className="mb-3"></div>

        <button type="submit" className="btn btn-primary">Send</button>
      </form>
      {status && <p className="mt-2">{status}</p>}
    </section>
  )
}
