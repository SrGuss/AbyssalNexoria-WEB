import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Payment, initMercadoPago } from '@mercadopago/sdk-react'
import {
  ArrowUpRight, Menu, X, Copy, Check, Shield, Sparkles, Package, ShoppingCart,
  Sword, Crown, Gem, Compass, ChevronRight, Gamepad2, LogIn, LogOut, LockKeyhole,
  MapPin, Clock3, Search, Home, UserRound, Coins, Backpack, KeyRound, Plus, Minus, Trash2, Pencil, Save, RefreshCw, TrendingUp, TrendingDown,
  MessageCircle, MessagesSquare, Users
} from 'lucide-react'
import { DiscordAppPage, PrivacyPage, TermsPage } from './LegalPages.jsx'

const SERVER_IP = 'abyssalnexoria.blazebr.com:25710'
const WHATSAPP_GROUP_URL = 'https://chat.whatsapp.com/FZ2M4ko7PaDCfU26zDFDCy'
// Discord ainda sem link: quando existir, preencher aqui e o card vira clicável.
const DISCORD_URL = 'https://discord.gg/7ySVTRxCvc'
const ITEM_ICON_BASE = 'https://raw.githubusercontent.com/PrismarineJS/minecraft-assets/master/data/1.21.8/items/'
const MP_PUBLIC_KEY = import.meta.env.VITE_MP_PUBLIC_KEY || ''
if (MP_PUBLIC_KEY) initMercadoPago(MP_PUBLIC_KEY, { locale: 'pt-BR' })
const MP_PAYMENT_CUSTOMIZATION = { paymentMethods: { creditCard: 'all', debitCard: 'all', bankTransfer: 'all', maxInstallments: 6 } }

function isValidCpf(value) {
  const digits = String(value || '').replace(/\D/g, '')
  if (!/^\d{11}$/.test(digits) || /^([0-9])\1{10}$/.test(digits)) return false
  const checkDigit = length => {
    let sum = 0
    for (let index = 0; index < length; index++) sum += Number(digits[index]) * (length + 1 - index)
    const remainder = (sum * 10) % 11
    return remainder === 10 ? 0 : remainder
  }
  return checkDigit(9) === Number(digits[9]) && checkDigit(10) === Number(digits[10])
}
// O servidor do site repassa /api/* para a API (mesma origem = cookie de sessão funciona)
const api = path => `/api${path}`
const toPlayer = d => ({ id: d.nick, nick: d.nick, syncedAt: d.updatedAt, ...(d.profile || {}), email: d.email, emailVerified: d.emailVerified, emailRequired: d.emailRequired, emailDeadline: d.emailDeadline })
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const brasiliaDate = value => {
  if (!value) return null
  const raw = String(value)
  const instant = new Date(typeof value === 'number' || /(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw) ? value : `${raw.replace(' ', 'T')}Z`)
  return Number.isNaN(instant.getTime()) ? null : instant
}
const formatSiteDateTime = value => {
  const instant = brasiliaDate(value)
  return instant ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' }).format(instant) : '—'
}
const formatCountdown = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
const brasiliaDateParts = date => Object.fromEntries(new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit',
}).formatToParts(date).map(part => [part.type, part.value]))
const currentBrasiliaMonth = () => { const parts = brasiliaDateParts(new Date()); return `${parts.year}-${parts.month}` }
const currentBrasiliaDate = () => { const parts = brasiliaDateParts(new Date()); return `${parts.year}-${parts.month}-${parts.day}` }

function loadMe() {
  return fetch(api('/v1/site/me'), { credentials: 'include' })
    .then(response => response.ok ? response.json() : Promise.reject())
    .then(toPlayer)
    .catch(() => null)
}

const HOME_HASHES = ['', '#', '#inicio', '#universo', '#vitrine', '#como-jogar', '#comunidade']
function pageFromHash() {
  const hash = window.location.hash
  if (hash === '#conta') return 'account'
  if (hash === '#admin') return 'admin'
  if (hash === '#loja') return 'store'
  if (hash === '#termos') return 'terms'
  if (hash === '#privacidade') return 'privacy'
  if (hash === '#discord-app') return 'discord-app'
  return HOME_HASHES.includes(hash) ? 'home' : 'notfound'
}
const normalizeText = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const onlyDigits = (value, max) => String(value || '').replace(/\D/g, '').slice(0, max)
const formatCpf = value => onlyDigits(value, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2')
const normalizeEmail = value => String(value || '').trim().toLowerCase()
const isPlausibleEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmail(value))

function LoadingRows({ label }) {
  return <div className="loading-rows" role="status" aria-label={label}><span className="sr-only">{label}</span>{[0,1,2,3].map(item => <div className="loading-row" key={item} aria-hidden="true"><span className="skeleton skeleton-icon" /><span><i className="skeleton skeleton-line short" /><i className="skeleton skeleton-line" /></span><i className="skeleton skeleton-pill" /></div>)}</div>
}
function BusyProgress({ children }) {
  return <div className="busy-progress" role="status" aria-live="polite"><span>{children}</span><i aria-hidden="true"><b /></i></div>
}


function HeroAtmosphere() {
  const sceneRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const scene = sceneRef.current
    const canvas = canvasRef.current
    if (!scene || !canvas) return undefined

    const context = canvas.getContext('2d')
    if (!context) return undefined

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const colors = ['103,232,249', '196,181,253', '255,255,255', '167,139,250']
    let width = 0
    let height = 0
    let particles = []
    let frame = 0
    let lastTime = 0
    let inView = true
    let fogAnimations = []

    const makeParticle = (initial = false) => ({
      x: Math.random() * width,
      y: initial ? Math.random() * height : height + 6 + Math.random() * 24,
      // Poeira de névoa: 1–3px de diâmetro, quase sempre no menor tamanho.
      radius: .5 + Math.pow(Math.random(), 2.2),
      speed: 4 + Math.random() * 9,
      sway: 3 + Math.random() * 8,
      phase: Math.random() * Math.PI * 2,
      pulse: .18 + Math.random() * .32,
      alpha: .08 + Math.random() * .20,
      color: colors[Math.floor(Math.random() * colors.length)],
    })

    const draw = (time = 0) => {
      context.clearRect(0, 0, width, height)
      for (const particle of particles) {
        const swayX = Math.sin(particle.phase + time * .00016) * particle.sway
        const alpha = particle.alpha * (.82 + Math.sin(particle.phase + time * .001 * particle.pulse) * .18)
        const x = particle.x + swayX

        context.beginPath()
        context.fillStyle = `rgba(${particle.color},${alpha * .05})`
        context.arc(x, particle.y, particle.radius * 2.4, 0, Math.PI * 2)
        context.fill()

        context.beginPath()
        context.fillStyle = `rgba(${particle.color},${alpha})`
        context.shadowColor = `rgba(${particle.color},.28)`
        context.shadowBlur = 3
        context.arc(x, particle.y, particle.radius, 0, Math.PI * 2)
        context.fill()
        context.shadowBlur = 0
      }
    }

    const resize = () => {
      const rect = scene.getBoundingClientRect()
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      const ratio = Math.min(window.devicePixelRatio || 1, 1.75)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(ratio, 0, 0, ratio, 0, 0)

      const count = Math.round(Math.min(42, Math.max(22, width * height / 42000)))
      particles = Array.from({ length: count }, () => makeParticle(true))
      if (motionQuery.matches) draw(1200)
    }

    const tick = time => {
      frame = 0
      if (!inView || document.hidden || motionQuery.matches) return
      const elapsed = Math.min(50, lastTime ? time - lastTime : 16.7)
      lastTime = time
      for (let index = 0; index < particles.length; index += 1) {
        const particle = particles[index]
        particle.y -= particle.speed * elapsed / 1000
        particle.phase += elapsed * .00012
        if (particle.y < -8) particles[index] = makeParticle()
      }
      draw(time)
      frame = window.requestAnimationFrame(tick)
    }

    const syncPlayback = () => {
      const shouldPlay = inView && !document.hidden && !motionQuery.matches
      fogAnimations.forEach(animation => shouldPlay ? animation.play() : animation.pause())
      if (shouldPlay && !frame) {
        lastTime = 0
        frame = window.requestAnimationFrame(tick)
      }
      if (!shouldPlay && frame) {
        window.cancelAnimationFrame(frame)
        frame = 0
      }
      if (motionQuery.matches) draw(1200)
    }

    const startFog = () => {
      fogAnimations.forEach(animation => animation.cancel())
      fogAnimations = []
      if (motionQuery.matches || typeof scene.animate !== 'function') return
      fogAnimations = [...scene.querySelectorAll('.hero-fog')].map((fog, index) => fog.animate([
        { transform: `translate3d(${-4 - index * 1.5}%, ${10 + index * 4}px, 0) scale(1)`, opacity: .42 - index * .08 },
        { transform: `translate3d(${4 + index * 1.5}%, ${-16 - index * 5}px, 0) scale(1.07)`, opacity: .68 - index * .11 },
      ], {
        duration: 26000 + index * 9000,
        delay: index * -4200,
        direction: index % 2 ? 'alternate-reverse' : 'alternate',
        easing: 'ease-in-out',
        iterations: Infinity,
      }))
    }

    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; syncPlayback() }, { threshold: .02 })
      : null
    const resizeObserver = 'ResizeObserver' in window ? new ResizeObserver(resize) : null
    const onMotionChange = () => { startFog(); syncPlayback() }

    const onScroll = () => {
      if (motionQuery.matches) return
      const rect = scene.getBoundingClientRect()
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)))
      scene.style.setProperty('--dragon-parallax', `${progress * 34}px`)
    }

    resize()
    startFog()
    onScroll()
    observer?.observe(scene)
    resizeObserver?.observe(scene)
    if (!resizeObserver) window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', syncPlayback)
    window.addEventListener('scroll', onScroll, { passive: true })
    motionQuery.addEventListener?.('change', onMotionChange)
    syncPlayback()

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      fogAnimations.forEach(animation => animation.cancel())
      observer?.disconnect()
      resizeObserver?.disconnect()
      if (!resizeObserver) window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', syncPlayback)
      window.removeEventListener('scroll', onScroll)
      motionQuery.removeEventListener?.('change', onMotionChange)
    }
  }, [])

  return (
    <div className="hero-scene" ref={sceneRef} aria-hidden="true">
      <div className="hero-dragon"><img src="/hero-dragon.webp" alt="" /></div>
      <div className="hero-fog fog-a" />
      <div className="hero-fog fog-b" />
      <div className="hero-fog fog-c" />
      <canvas className="hero-particles-canvas" ref={canvasRef} />
    </div>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [player, setPlayer] = useState(null)
  const [loginOpen, setLoginOpen] = useState(false)
  const [credentials, setCredentials] = useState({ nick: '', password: '' })
  const [loginMode, setLoginMode] = useState('password')
  const [loginEmail, setLoginEmail] = useState('')
  const [loginCode, setLoginCode] = useState('')
  const [emailCodeRequested, setEmailCodeRequested] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [loginNotice, setLoginNotice] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)
  const [codeExpiresAt, setCodeExpiresAt] = useState(0)
  const [loginNow, setLoginNow] = useState(Date.now())
  const [page, setPage] = useState(() => pageFromHash())

  useEffect(() => { if (!emailCodeRequested || !codeExpiresAt) return; const timer = window.setInterval(() => setLoginNow(Date.now()), 1000); return () => window.clearInterval(timer) }, [emailCodeRequested, codeExpiresAt])
  useEffect(() => {
    // Remove os favicons anteriores
    document.querySelectorAll('link[rel*="icon"]').forEach((icon) => {
      icon.remove();
    });

    // Define o favicon do Abyssal Nexoria
    const favicon = document.createElement("link");

    favicon.rel = "icon";
    favicon.type = "image/png";
    favicon.href = "/favicon.png?v=2";

    document.head.appendChild(favicon);
  }, []);

  useEffect(() => {
    loadMe().then(setPlayer)
  }, [])

  useEffect(() => {
    const syncPage = () => setPage(pageFromHash())
    window.addEventListener('hashchange', syncPage)
    return () => window.removeEventListener('hashchange', syncPage)
  }, [])

  useEffect(() => {
    if (['store', 'terms', 'privacy'].includes(page)) window.scrollTo(0, 0)
  }, [page])

  useEffect(() => {
    const onKey = event => { if (event.key === 'Escape') { setLoginOpen(false); setMenuOpen(false) } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const items = document.querySelectorAll('[data-reveal]:not(.is-revealed)')
    if (!('IntersectionObserver' in window)) { items.forEach(item => item.classList.add('is-revealed')); return }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-revealed'); observer.unobserve(entry.target) }
    }), { threshold: 0.12 })
    items.forEach(item => observer.observe(item))
    return () => observer.disconnect()
  }, [page])

  useEffect(() => {
    if (!player?.id || page !== 'account') return
    let active = true
    const refresh = () => loadMe().then(data => { if (active) setPlayer(data) })
    const timer = window.setInterval(refresh, 15000)
    return () => { active = false; window.clearInterval(timer) }
  }, [player?.id, page])

  async function copyIp() {
    try {
      await navigator.clipboard.writeText(SERVER_IP)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      window.prompt('Copie o endereço do servidor:', SERVER_IP)
    }
  }

  async function login(event) {
    event.preventDefault()
    setLoggingIn(true)
    setLoginError('')
    setLoginNotice('')
    try {
      const emailLogin = loginMode === 'email'
      const requestingCode = emailLogin && !emailCodeRequested
      const endpoint = emailLogin
        ? `/v1/site/auth/email-code/${requestingCode ? 'request' : 'verify'}`
        : '/v1/site/login'
      const body = emailLogin
        ? { email: normalizeEmail(loginEmail), ...(requestingCode ? {} : { code: onlyDigits(loginCode, 6) }) }
        : { nick: credentials.nick.trim(), password: credentials.password }
      const response = await fetch(api(endpoint), { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const data = await response.json().catch(() => ({}))
      if (response.status === 401) throw new Error(emailLogin ? 'Código inválido ou expirado.' : 'Nick ou senha incorretos.')
      if (response.status === 429) throw new Error('Muitas tentativas. Aguarde alguns minutos.')
      if (!response.ok) throw new Error('Serviço indisponível. Tente novamente em instantes.')
      if (requestingCode) {
        setEmailCodeRequested(true); setCodeExpiresAt(Date.now() + 5 * 60 * 1000); setLoginNow(Date.now())
        setLoginNotice(data.message || 'Se houver uma conta vinculada a este e-mail, enviaremos um código.')
        return
      }
      setPlayer(await loadMe())
      setLoginOpen(false)
      setCredentials({ nick: '', password: '' })
      setLoginEmail('')
      setLoginCode('')
      setEmailCodeRequested(false)
      window.location.hash = page === 'store' ? 'loja' : 'conta'
    } catch (error) {
      setLoginError(error.message || 'Não foi possível entrar.')
    } finally { setLoggingIn(false) }
  }

  function logout() { fetch(api('/v1/site/logout'), { method: 'POST', credentials: 'include' }); setPlayer(null); window.location.hash = '' }

  async function refreshNow() {
    await fetch(api('/v1/site/refresh'), { method: 'POST', credentials: 'include' }).catch(() => {})
    await sleep(7000) // o Bridge consulta a API a cada ~5 s
    setPlayer(await loadMe())
  }

  function openAccount() {
    if (player) window.location.hash = 'conta'
    else setLoginOpen(true)
  }

  return (
    <div className="site-shell">
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="topbar">
        <a className="brand" href="#" aria-label="Abyssal Nexoria início">
          <span className="brand-mark"><Compass size={22} /></span>
          <span className="brand-copy">
            <strong>ABYSSAL <em>NEXORIA</em></strong>
            <small>O REINO ALÉM DO VÉU</small>
          </span>
        </a>

        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menuOpen} aria-controls="menu-principal">
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav id="menu-principal" aria-label="Navegação principal" className={menuOpen ? 'nav nav-open' : 'nav'}>
          <a href="#" onClick={() => setMenuOpen(false)}>Início</a>
          <a href="#universo" onClick={() => setMenuOpen(false)}>O universo</a>
          <a href="#loja" className={page === 'store' ? 'active' : ''} aria-current={page === 'store' ? 'page' : undefined} onClick={() => setMenuOpen(false)}>Loja</a>
          <a href="#como-jogar" onClick={() => setMenuOpen(false)}>Como jogar</a>
          <a href="#comunidade" onClick={() => setMenuOpen(false)}>Comunidade</a>
          <a className="nav-cta" href="#loja" onClick={() => setMenuOpen(false)}>Explorar loja <ArrowUpRight size={16} /></a>
          <button className="account-link" onClick={openAccount}>{player ? <><Compass size={15} /> Minha conta</> : <><LogIn size={15} /> Minha conta</>}</button>
          {player && <button className="account-link account-logout" onClick={logout}><LogOut size={15} /> Sair</button>}
          <a className="admin-link" href="#admin" onClick={() => setMenuOpen(false)}><LockKeyhole size={14} /> Admin</a>
        </nav>
      </header>

      <main id="conteudo">{page === 'admin' ? <AdminPanel /> : page === 'terms' ? <TermsPage /> : page === 'privacy' ? <PrivacyPage /> : page === 'discord-app' ? <DiscordAppPage /> : page === 'store' ? <StorePage player={player} onLogin={() => setLoginOpen(true)} /> : page === 'account' ? (
        player ? <PlayerPanel player={player} onRefresh={refreshNow} /> : <section className="account-gate section-wrap"><span className="login-mark"><Shield size={24} /></span><h1>Área <span>restrita.</span></h1><p>Entre com sua conta do servidor para acessar seu perfil, inventário e progresso.</p><button className="button button-primary" onClick={() => setLoginOpen(true)}>Entrar na conta <LogIn size={17} /></button></section>
      ) : page === 'notfound' ? (
        <section className="notfound section-wrap">
          <span className="login-mark"><Compass size={26} /></span>
          <p className="section-kicker"><span>ERRO 404</span> FORA DO MAPA</p>
          <h1>Esta trilha não<br /><span>existe no abismo.</span></h1>
          <p>O endereço que você abriu não leva a nenhuma página do reino. Volte ao início ou explore a loja.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#">Voltar ao início <ChevronRight size={18} /></a>
            <a className="button button-ghost" href="#loja"><ShoppingCart size={17} /> Abrir loja</a>
          </div>
        </section>
      ) : <>
        <section className="hero" id="inicio">
          <HeroAtmosphere />
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-word" aria-hidden="true">ABYSSAL</div>
          <div className="hero-content">
            <div className="eyebrow"><span className="eyebrow-dot" /> UM NOVO MUNDO AGUARDA</div>
            <h1>O abismo<br />esconde <span>lendas.</span></h1>
            <p className="hero-description">
              Atravesse ruínas esquecidas, descubra poderes antigos e escreva
              seu nome na história de um mundo que nunca deixa de surpreender.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#como-jogar">Entrar na aventura <ChevronRight size={18} /></a>
              <a className="button button-ghost" href="#universo"><Compass size={17} /> Conhecer o mundo</a>
            </div>
            <div className={copied ? 'server-chip is-copied' : 'server-chip'} role="status">
              <span className="server-status"><i /></span>
              <span><strong>Endereço do servidor</strong><small>{SERVER_IP}</small></span>
              <button onClick={copyIp} aria-label="Copiar endereço" title="Copiar endereço">
                {copied ? <Check size={17} /> : <Copy size={17} />}
              </button>
            </div>
            <p className="demo-note">Caso não consiga conectar, chame um administrador.</p>
          </div>
          <div className="hero-bottom"><span>DESCUBRA O DESCONHECIDO</span><span className="scroll-line" /><span>ROLE PARA EXPLORAR</span></div>
        </section>

        <section data-reveal className="intro section-wrap" id="universo">
          <div className="section-kicker"><span>01</span> UM UNIVERSO À SUA ESPERA</div>
          <div className="intro-layout">
            <h2>Não é apenas<br />um servidor.<br /><span>É outro mundo.</span></h2>
            <div className="intro-copy">
              <p>Uma aventura em constante evolução, onde exploração, progressão e comunidade se encontram. Prepare seu equipamento: há segredos escondidos para quem ousa ir além.</p>
              <div className="feature-list">
                <div><span className="feature-icon"><Compass /></span><span><strong>Explore sem limites</strong><small>Descubra regiões e ruínas misteriosas.</small></span></div>
                <div><span className="feature-icon"><Sword /></span><span><strong>Construa sua lenda</strong><small>Progrida, enfrente desafios e evolua.</small></span></div>
                <div><span className="feature-icon"><Gamepad2 /></span><span><strong>Faça parte da história</strong><small>Uma comunidade moldando o mundo.</small></span></div>
              </div>
            </div>
          </div>
        </section>

        <section data-reveal className="shop-section" id="vitrine">
          <div className="section-wrap">
            <div className="section-kicker"><span>02</span> A LOJA DO ABISMO</div>
            <div className="shop-heading">
              <div><h2>Seu próximo nível<br />começa <span>aqui.</span></h2></div>
              <p>Vantagens, itens e novidades de Nexoria reunidos em um só lugar.</p>
            </div>
            <a className="button button-primary store-visit" href="#loja"><ShoppingCart size={17} /> Abrir loja <ArrowUpRight size={16} /></a>
          </div>
        </section>

        <section data-reveal className="join-section section-wrap" id="como-jogar">
          <div className="join-card">
            <div className="join-sigil"><Compass size={38} /></div>
            <div className="join-copy">
              <div className="section-kicker"><span>03</span> SUA JORNADA COMEÇA AGORA</div>
              <h2>O abismo está<br /><span>chamando.</span></h2>
              <p>Prepare seu Minecraft, reúna seus amigos e venha descobrir o que existe além do véu.</p>
            </div>
            <div className="join-actions">
              <button className={copied ? 'button button-primary is-copied' : 'button button-primary'} onClick={copyIp} aria-live="polite">{copied ? <Check size={17} /> : <Copy size={17} />}{copied ? 'Endereço copiado' : 'Copiar endereço'}</button>
              <span>Java / Bedrock — compatibilidade a confirmar</span>
            </div>
          </div>
        </section>

        <section data-reveal className="community-section section-wrap" id="comunidade">
          <div className="section-kicker"><span>04</span> A COMUNIDADE DO REINO</div>
          <div className="community-heading">
            <h2>Ninguém explora<br />o abismo <span>sozinho.</span></h2>
            <p>Entre para o grupo, conheça outros exploradores, tire dúvidas e fique por dentro das novidades do servidor.</p>
          </div>
          <div className="community-grid">
            <article className="community-card community-whatsapp">
              <span className="community-icon"><MessageCircle size={24} /></span>
              <h3>Grupo no WhatsApp</h3>
              <p>O ponto de encontro oficial dos jogadores: avisos, eventos, ajuda e conversa fora do jogo.</p>
              <a className="button button-whatsapp" href={WHATSAPP_GROUP_URL} target="_blank" rel="noopener noreferrer">Entrar no grupo <ArrowUpRight size={16} /></a>
            </article>
            <article className="community-card community-discord">
              <span className="community-icon"><MessagesSquare size={24} /></span>
              <h3>Discord</h3>
              <p>Canais de avisos, suporte, sugestões e chamadas de voz para reunir a comunidade fora do jogo.</p>
              {DISCORD_URL
                ? <a className="button button-ghost" href={DISCORD_URL} target="_blank" rel="noopener noreferrer">Entrar no Discord <ArrowUpRight size={16} /></a>
                : <span className="button button-soon" aria-disabled="true">Em breve</span>}
            </article>
          </div>
        </section>
      </>}</main>

      {loginOpen && <div className="login-overlay" role="dialog" aria-modal="true" aria-labelledby="login-title" onClick={event => { if (event.target === event.currentTarget) setLoginOpen(false) }}>
        <form className="login-card" onSubmit={login}>
          <button type="button" className="login-close" onClick={() => setLoginOpen(false)} aria-label="Fechar"><X size={19} /></button>
          <span className="login-mark"><Compass size={24} /></span>
          <p className="section-kicker"><span>ÁREA DO JOGADOR</span></p>
          <h2 id="login-title">Sua jornada<br /><span>continua aqui.</span></h2>
          <div className="login-method-switch" role="group" aria-label="Método de entrada">
            <button type="button" className={loginMode === 'password' ? 'active' : ''} onClick={() => { setLoginMode('password'); setLoginError(''); setLoginNotice('') }}>Nick e senha</button>
            <button type="button" className={loginMode === 'email' ? 'active' : ''} onClick={() => { setLoginMode('email'); setLoginError(''); setLoginNotice('') }}>Código por e-mail</button>
          </div>
          {loginMode === 'password' ? <>
            <p>Entre com o mesmo nick e senha do servidor. Jogadores Bedrock: use o nick com o ponto no início.</p>
            <label>Nick<input required value={credentials.nick} onChange={event => setCredentials({ ...credentials, nick: event.target.value.replace(/\s+/g, '') })} autoComplete="username" placeholder="Seu nick no Minecraft" aria-invalid={credentials.nick.length > 0 && !/^\.?[A-Za-z0-9_]{3,16}$/.test(credentials.nick)} aria-describedby="login-nick-hint" /><small id="login-nick-hint" className="field-hint">{credentials.nick && !/^\.?[A-Za-z0-9_]{3,16}$/.test(credentials.nick) ? 'Use de 3 a 16 letras, números ou _ (Bedrock pode começar com ponto).' : 'Sem espaços; corrigimos a digitação automaticamente.'}</small></label>
            <label>Senha<input required type="password" value={credentials.password} onChange={event => setCredentials({ ...credentials, password: event.target.value })} autoComplete="current-password" placeholder="Sua senha" /></label>
          </> : <>
            <p>Use o e-mail confirmado na sua conta. O código vale por cinco minutos.</p>
            <label>E-mail<input required type="email" value={loginEmail} onChange={event => setLoginEmail(event.target.value.replace(/\s+/g, ''))} onBlur={() => setLoginEmail(normalizeEmail(loginEmail))} autoComplete="email" inputMode="email" placeholder="voce@exemplo.com" disabled={emailCodeRequested} aria-invalid={loginEmail.length > 3 && !isPlausibleEmail(loginEmail)} aria-describedby="login-email-hint" /><small id="login-email-hint" className="field-hint">{loginEmail.length > 3 && !isPlausibleEmail(loginEmail) ? 'Confira o e-mail: falta algo como @dominio.com.' : 'Aceitamos maiúsculas e espaços; normalizamos para você.'}</small></label>
            {emailCodeRequested && <>
              <label>Código de seis dígitos<input required inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" value={loginCode} onChange={event => setLoginCode(onlyDigits(event.target.value, 6))} aria-describedby="login-code-hint" /><small id="login-code-hint" className="field-hint">{loginCode.length}/6 dígitos{codeExpiresAt ? ` · expira em ${formatCountdown(Math.max(0, Math.ceil((codeExpiresAt - loginNow) / 1000)))}` : ''}</small></label>
              <button type="button" className="login-change-email" onClick={() => { setEmailCodeRequested(false); setCodeExpiresAt(0); setLoginCode(''); setLoginNotice('') }}>Alterar e-mail</button>
            </>}
          </>}
          {loginNotice && <p className="login-notice" role="status">{loginNotice}</p>}
          {loginError && <p className="login-error" role="alert">{loginError}</p>}
          {loggingIn && <BusyProgress>{emailCodeRequested ? 'Validando código com segurança…' : loginMode === 'email' ? 'Enviando código para seu e-mail…' : 'Conferindo sua conta no servidor…'}</BusyProgress>}<button className="button button-primary" disabled={loggingIn} aria-busy={loggingIn}>{loggingIn ? (emailCodeRequested ? 'Validando…' : 'Enviando…') : loginMode === 'email' && !emailCodeRequested ? 'Enviar código' : 'Entrar na conta'} <ChevronRight size={17} /></button>
        </form>
      </div>}

      <nav className="bottom-nav" aria-label="Navegação rápida">
        <a href="#" className={page === 'home' ? 'active' : ''} aria-current={page === 'home' ? 'page' : undefined}><Home size={20} /><span>Início</span></a>
        <a href="#universo"><Compass size={20} /><span>Universo</span></a>
        <a href="#loja" className={page === 'store' ? 'active' : ''} aria-current={page === 'store' ? 'page' : undefined}><ShoppingCart size={20} /><span>Loja</span></a>
        <a href="#comunidade"><Users size={20} /><span>Comunidade</span></a>
        <button type="button" className={page === 'account' ? 'active' : ''} onClick={openAccount}><UserRound size={20} /><span>Conta</span></button>
      </nav>

      <footer className="footer">
        <a className="brand footer-brand" href="#"><span className="brand-mark"><Compass size={20} /></span><span className="brand-copy"><strong>ABYSSAL <em>NEXORIA</em></strong><small>O REINO ALÉM DO VÉU</small></span></a>
        <p>Um mundo de fantasia, feito para exploradores.</p>
        <nav className="footer-legal" aria-label="Documentos legais">
          <a href="#discord-app">Aplicativo Discord</a>
          <a href="#termos">Termos de Serviço</a>
          <a href="#privacidade">Política de Privacidade</a>
        </nav>
        <nav className="footer-community" aria-label="Comunidade">
          <a href={WHATSAPP_GROUP_URL} target="_blank" rel="noopener noreferrer"><MessageCircle size={15} /> WhatsApp</a>
          {DISCORD_URL
            ? <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer"><MessagesSquare size={15} /> Discord</a>
            : <span className="footer-soon" aria-disabled="true"><MessagesSquare size={15} /> Discord · em breve</span>}
        </nav>
        <span className="footer-copy">© {new Date().getFullYear()} Abyssal Nexoria. Projeto independente.</span>
      </footer>
    </div>
  )
}

function StorePage({ player, onLogin }) {
  const [catalog, setCatalog] = useState({ categories: [], products: [] })
  const [category, setCategory] = useState('all')
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nexoria-store-cart') || '{}') } catch { return {} }
  })
  const [preserveItems, setPreserveItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nexoria-store-preserve-items') || '{}') } catch { return {} }
  })
  const [loading, setLoading] = useState(true)
  const [checkoutBusy, setCheckoutBusy] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [paymentResult, setPaymentResult] = useState(null)
  const [pendingOrderId, setPendingOrderId] = useState('')
  const [error, setError] = useState('')
  const [payerCpf, setPayerCpf] = useState('')
  const payerCpfRef = useRef('')
  const [verificationBusy, setVerificationBusy] = useState(false)
  const [verificationMessage, setVerificationMessage] = useState('')
  const verificationBusyRef = useRef(false)
  const [siteNow, setSiteNow] = useState(Date.now())
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [catalogRevision, setCatalogRevision] = useState(0)
  const [visibleLimit, setVisibleLimit] = useState(9)
  const [addedId, setAddedId] = useState(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    fetch(api('/v1/site/store/catalog')).then(response => response.ok ? response.json() : Promise.reject())
      .then(data => { if (active) setCatalog(data) })
      .catch(() => { if (active) setError('Não foi possível carregar a loja.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [catalogRevision])

  useEffect(() => {
    localStorage.setItem('nexoria-store-cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    localStorage.setItem('nexoria-store-preserve-items', JSON.stringify(preserveItems))
  }, [preserveItems])

  useEffect(() => {
    if (!paymentResult?.expiresAt || !['pending', 'in_process'].includes(paymentResult.status)) return
    const timer = window.setInterval(() => {
      const currentTime = Date.now()
      setSiteNow(currentTime)
      if (currentTime >= Number(paymentResult.expiresAt)) setPendingOrderId('')
    }, 1000)
    return () => window.clearInterval(timer)
  }, [paymentResult?.expiresAt, paymentResult?.status])

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 350)
    return () => window.clearTimeout(timer)
  }, [search])

  const visibleProducts = catalog.products.filter(product => {
    if (category !== 'all' && product.categoryId !== category) return false
    const term = normalizeText(debouncedSearch.trim())
    if (!term) return true
    return normalizeText(`${product.name} ${product.description || ''} ${product.category || ''} ${product.productType || ''}`).includes(term)
  })
  useEffect(() => { setVisibleLimit(9) }, [category, debouncedSearch])
  const shownProducts = visibleProducts.slice(0, visibleLimit)
  const cartItems = useMemo(() => catalog.products.filter(product => Number(cart[product.id]) > 0), [catalog.products, cart])
  const total = useMemo(() => cartItems.reduce((sum, product) => sum
    + (product.priceCents + (preserveItems[product.id] ? product.permanentItemsPriceCents : 0)) * Number(cart[product.id]), 0), [cartItems, cart, preserveItems])
  const paymentInitialization = useMemo(() => ({ amount: total / 100 }), [total])
  const money = cents => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  const refreshPaymentStatus = useCallback(async (manual = false) => {
    if (!pendingOrderId || verificationBusyRef.current) return
    verificationBusyRef.current = true
    setVerificationBusy(true)
    if (manual) setVerificationMessage('')
    try {
      const response = await fetch(api(`/v1/site/store/orders/${encodeURIComponent(pendingOrderId)}/verify`), {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: '{}',
      })
      const order = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(order.error || 'payment_status_unavailable')
      if (order.status === 'paid') {
        setPaymentResult(current => ({ ...current, status: 'approved' }))
        setCart({})
        setPreserveItems({})
        setPendingOrderId('')
        setVerificationMessage('')
      } else if (order.status === 'failed') {
        setPaymentResult(current => ({ ...current, status: 'failed' }))
        setPendingOrderId('')
        setVerificationMessage('')
      } else if (manual) {
        setVerificationMessage('Ainda não recebemos a confirmação. Se já pagou, aguarde um pouco e consulte novamente.')
      }
    } catch {
      if (manual) setVerificationMessage('Não foi possível consultar agora. Tente novamente em instantes.')
    } finally {
      verificationBusyRef.current = false
      setVerificationBusy(false)
    }
  }, [pendingOrderId])

  useEffect(() => {
    if (!pendingOrderId) return
    refreshPaymentStatus()
    const timer = window.setInterval(() => refreshPaymentStatus(), 15000)
    return () => window.clearInterval(timer)
  }, [pendingOrderId, refreshPaymentStatus])

  function changeQuantity(id, amount) {
    if (Number(cart[id] || 0) + amount <= 0) {
      setPreserveItems(current => { const next = { ...current }; delete next[id]; return next })
    }
    setCart(current => {
      const next = { ...current }
      const quantity = Math.min(99, Math.max(0, Number(next[id] || 0) + amount))
      if (quantity) next[id] = quantity
      else delete next[id]
      return next
    })
  }

  function checkout() {
    if (!player) return onLogin()
    setCheckoutOpen(true)
    setError('')
  }

  const submitPayment = useCallback(async ({ formData, paymentType }) => {
    setCheckoutBusy(true)
    setError('')
    try {
      let payment = { ...formData, checkout_payment_type: paymentType }
      if (formData.payment_method_id === 'pix') {
        const cpf = payerCpfRef.current
        if (!isValidCpf(cpf)) throw new Error('Informe um CPF válido do titular para pagar com Pix.')
        payment = { ...payment, payer: { ...formData.payer, identification: { type: 'CPF', number: cpf } } }
      }
      const response = await fetch(api('/v1/site/store/payments'), {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cartItems.map(product => ({ id: product.id, quantity: Number(cart[product.id]), preserveItems: Boolean(preserveItems[product.id]) })),
          payment,
        }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        const messages = {
          payments_not_configured: 'O pagamento ainda não está configurado pela administração.',
          invalid_cart: 'O carrinho está inválido. Atualize a loja e tente novamente.',
          invalid_total: 'O total da compra está inválido. Revise o carrinho.',
          products_unavailable: 'Algum produto mudou. Atualize a loja e revise o carrinho.',
          invalid_payment_data: 'Confira os dados do pagador e tente novamente.',
          pix_identification_required: 'Para pagar com Pix, informe CPF ou CNPJ nos dados solicitados pelo Mercado Pago.',
          pix_cpf_invalid: 'Informe um CPF válido do titular para pagar com Pix.',
          payment_rejected: 'O pagamento não foi autorizado. Confira os dados ou escolha outro método.',
          payment_verification_failed: 'Não foi possível confirmar o valor do pagamento. Entre em contato com o suporte.',
          checkout_unavailable: 'O Mercado Pago está indisponível. Tente novamente.',
        }
        const message = messages[data.error]
          || `A API de pagamento respondeu com erro HTTP ${response.status}. Confirme se a versão atualizada da API foi publicada.`
        const detail = data.statusDetail || data.causeCodes?.join(', ')
        throw new Error(detail ? `${message} (Mercado Pago: ${detail})` : message)
      }
      if (['rejected', 'cancelled'].includes(data.status))
        throw new Error('O pagamento não foi autorizado. Confira os dados ou escolha outro método.')
      setPaymentResult(data)
      if (data.status === 'approved') { setCart({}); setPreserveItems({}) }
      else if (data.status === 'pending' || data.status === 'in_process') setPendingOrderId(data.orderId)
      else throw new Error('O Mercado Pago retornou um status de pagamento inesperado.')
      return data
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível iniciar o pagamento.')
      throw requestError
    } finally {
      setCheckoutBusy(false)
    }
  }, [cartItems, cart, preserveItems])

  const handlePaymentError = useCallback(() => {
    setError('Não foi possível carregar o formulário de pagamento. Atualize a página e tente novamente.')
  }, [])

  return <section className="store-page section-wrap" id="loja">
    <div className="store-heading">
      <div><div className="section-kicker"><span>ABYSSAL NEXORIA · LOJA OFICIAL</span></div><h1>Escolha sua <span>vantagem.</span></h1><p>Benefícios e produtos para sua próxima jornada.</p></div>
      <div className="store-player">{player ? <><Shield size={16} /><span>Comprando para <strong>{player.nick}</strong></span></> : <button className="refresh-button" onClick={onLogin}><LogIn size={15} /> Entrar para comprar</button>}</div>
    </div>
    <div className="store-layout">
      <div className="store-catalog">
        <label className="store-search">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Buscar produtos</span>
          <input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Buscar VIP, chave, kit…" autoComplete="off" />
          {search && <button type="button" onClick={() => setSearch('')} aria-label="Limpar busca"><X size={16} /></button>}
        </label>
        <nav className="store-categories" aria-label="Categorias da loja">
          <button className={category === 'all' ? 'active' : ''} onClick={() => setCategory('all')}>Todos</button>
          {catalog.categories.map(item => <button key={item.id} className={category === item.id ? 'active' : ''} onClick={() => setCategory(item.id)}>{item.name}</button>)}
        </nav>
        {!loading && <p className="store-result-count" role="status">{visibleProducts.length} {visibleProducts.length === 1 ? 'produto encontrado' : 'produtos encontrados'}{category !== 'all' || debouncedSearch ? ' neste filtro' : ''}</p>}
        {loading ? <div className="store-products" role="status" aria-label="Carregando produtos">{[0,1,2,3,4,5].map(item => <div className="store-product skeleton-card" key={item} aria-hidden="true"><span className="skeleton skeleton-icon" /><span className="skeleton skeleton-line short" /><span className="skeleton skeleton-line" /><span className="skeleton skeleton-line" /><span className="skeleton skeleton-button" /></div>)}</div> : visibleProducts.length ? <div className="store-products">
          {shownProducts.map(product => <article className="store-product" key={product.id}>
            <div className="store-product-art">{product.productType === 'vip' ? <Crown size={24} /> : product.productType === 'key' ? <KeyRound size={24} /> : <Package size={24} />}</div>
            <span className="store-product-category">{product.category}</span>
            <h2>{product.name}</h2>
            <p>{product.description || 'Um novo benefício para sua jornada.'}</p>
            {product.productType === 'vip' && <small className="store-product-duration">{product.durationDays ? `${product.durationDays} dias` : 'Permanente'}</small>}
            {product.productType === 'vip' && product.permanentItemsPriceCents > 0 && <label className="store-preserve-option"><input type="checkbox" checked={Boolean(preserveItems[product.id])} onChange={event => setPreserveItems(current => ({ ...current, [product.id]: event.target.checked }))} /> Preservar itens permanentemente <strong>+ {money(product.permanentItemsPriceCents)}</strong></label>}
            <div className="store-product-bottom"><strong>{money(product.priceCents + (preserveItems[product.id] ? product.permanentItemsPriceCents : 0))}</strong><button className="store-add" onClick={() => { changeQuantity(product.id, 1); setAddedId(product.id); window.setTimeout(() => setAddedId(current => current === product.id ? null : current), 1400) }} aria-label={`Adicionar ${product.name} ao carrinho`} title="Adicionar ao carrinho">{addedId === product.id ? <><Check size={17} /> Adicionado</> : <><Plus size={17} /> Adicionar</>}</button></div>
          </article>)}
        </div> : <div className="store-empty"><ShoppingCart size={25} /><h2>{debouncedSearch ? 'Nada encontrado no abismo.' : 'A loja está sendo preparada.'}</h2><p>{debouncedSearch ? `Nenhum produto combina com “${debouncedSearch}”. Tente outro termo ou limpe a busca.` : 'Novos produtos estarão disponíveis em breve.'}</p>{debouncedSearch ? <button className="button button-ghost" onClick={() => { setSearch(''); setCategory('all') }}>Limpar busca e filtros</button> : error && <button className="button button-ghost" onClick={() => { setError(''); setCatalogRevision(value => value + 1) }}><RefreshCw size={16} /> Tentar carregar de novo</button>}</div>}
        {!loading && visibleProducts.length > shownProducts.length && <button type="button" className="button button-ghost store-show-more" onClick={() => setVisibleLimit(value => value + 9)}>Mostrar mais produtos ({visibleProducts.length - shownProducts.length} restantes)</button>}
      </div>
      <aside className="store-cart" aria-label="Carrinho">
        <div className="store-cart-heading"><h2><ShoppingCart size={18} /> Carrinho</h2><span>{cartItems.reduce((count, item) => count + Number(cart[item.id]), 0)}</span></div>
        {cartItems.length ? <div className="store-cart-items">{cartItems.map(item => <article className="store-cart-item" key={item.id}>
          <div className="store-cart-item-title"><strong>{item.name}</strong><small>{money(item.priceCents + (preserveItems[item.id] ? item.permanentItemsPriceCents : 0))} cada</small>{preserveItems[item.id] && <small>Itens permanentes</small>}</div>
          <div className="store-quantity"><button onClick={() => changeQuantity(item.id, -1)} aria-label={`Diminuir ${item.name}`}><Minus size={13} /></button><span>{cart[item.id]}</span><button onClick={() => changeQuantity(item.id, 1)} aria-label={`Aumentar ${item.name}`}><Plus size={13} /></button><button className="store-remove" onClick={() => setCart(current => { const next = { ...current }; delete next[item.id]; return next })} aria-label={`Remover ${item.name}`}><Trash2 size={14} /></button></div>
        </article>)}</div> : <p className="store-cart-empty">Seu carrinho está vazio.</p>}
        <div className="store-cart-total"><span>Total</span><strong>{money(total)}</strong></div>
        {error && <p className="login-error" role="alert">{error}</p>}
        {!checkoutOpen && <button className="button button-primary store-checkout" disabled={!cartItems.length || checkoutBusy} onClick={checkout}>{player ? 'Continuar para pagamento' : 'Entrar para continuar'} <ChevronRight size={17} /></button>}
        <small className="store-payment-note">Pagamento processado com segurança pelo Mercado Pago. Ao continuar, você concorda com os <a href="#termos" target="_blank" rel="noopener noreferrer">Termos de Serviço</a> e a <a href="#privacidade" target="_blank" rel="noopener noreferrer">Política de Privacidade</a>.</small>
        {checkoutOpen && <section className="store-payment-form" aria-label="Pagamento transparente">
          <div className="store-payment-heading"><strong>Pagamento</strong><button className="admin-dismiss" onClick={() => { setCheckoutOpen(false); setPaymentResult(null); setError('') }} aria-label="Fechar pagamento"><X size={15} /></button></div>
          {paymentResult?.status === 'approved' ? <div className="store-payment-state success"><Check size={19} /><div><strong>Pagamento aprovado</strong><small>Seu pedido foi confirmado.</small></div></div> : paymentResult?.expiresAt && Number(paymentResult.expiresAt) <= siteNow ? <div className="store-payment-state failed"><Clock3 size={19} /><div><strong>QR Code Pix expirado</strong><small>Este código não aceita mais pagamentos. Gere um novo para continuar.</small></div><button className="button button-primary store-new-pix" onClick={() => { setPaymentResult(null); setPendingOrderId(''); setVerificationMessage('') }}>Gerar novo QR Code <RefreshCw size={15} /></button></div> : paymentResult?.status === 'pending' || paymentResult?.status === 'in_process' ? <div className="store-payment-state"><Clock3 size={19} /><div><strong>Aguardando confirmação</strong><small>{paymentResult.pixQrCode ? `Pague com o Pix para concluir o pedido. Expira em ${formatCountdown(Math.max(0, Math.ceil((Number(paymentResult.expiresAt) - siteNow) / 1000)))}` : 'Estamos aguardando a confirmação do Mercado Pago.'}</small></div>
            {paymentResult.pixQrCodeBase64 && <img className="store-pix-qr" src={`data:image/png;base64,${paymentResult.pixQrCodeBase64}`} alt="QR Code Pix para pagamento" />}
            {paymentResult.pixQrCode && <label className="store-pix-code">Código Pix<input readOnly value={paymentResult.pixQrCode} onFocus={event => event.target.select()} /></label>}
            <small className="store-payment-verification-message" role="status">{verificationMessage || 'Consulta automática a cada 15 segundos; você não precisa atualizar a página.'}</small>
            <button className="button button-ghost store-payment-verify" onClick={() => refreshPaymentStatus(true)} disabled={verificationBusy}><RefreshCw size={15} />{verificationBusy ? 'Consultando…' : 'Já paguei'}</button>
            {paymentResult.ticketUrl && <a className="button button-ghost" href={paymentResult.ticketUrl} target="_blank" rel="noreferrer">Abrir boleto</a>}
          </div> : paymentResult?.status === 'failed' ? <div className="store-payment-state failed"><X size={19} /><div><strong>Pagamento não concluído</strong><small>Tente iniciar outro pagamento.</small></div></div> : MP_PUBLIC_KEY ? <>
            <p className="store-payment-hint">Informe os dados solicitados pelo Mercado Pago.</p>
            <label className="store-payer-cpf">CPF do titular (obrigatório para Pix)<input inputMode="numeric" autoComplete="off" maxLength={14} placeholder="000.000.000-00" value={formatCpf(payerCpf)} aria-invalid={payerCpf.length === 11 && !isValidCpf(payerCpf)} aria-describedby="payer-cpf-hint" onChange={event => { const value = onlyDigits(event.target.value, 11); payerCpfRef.current = value; setPayerCpf(value) }} /><small id="payer-cpf-hint" className={`field-hint ${payerCpf.length === 11 ? (isValidCpf(payerCpf) ? 'is-valid' : 'is-invalid') : ''}`}>{payerCpf.length === 11 ? (isValidCpf(payerCpf) ? 'CPF válido.' : 'CPF inválido; confira os números.') : `${payerCpf.length}/11 números; a máscara é automática.`}</small></label>{checkoutBusy && <BusyProgress>Preparando pagamento seguro no Mercado Pago… não feche esta tela.</BusyProgress>}
            <Payment
              initialization={paymentInitialization}
              customization={MP_PAYMENT_CUSTOMIZATION}
              onSubmit={submitPayment}
              onError={handlePaymentError}
              locale="pt-BR"
            />
          </> : <p className="login-error">Configure `VITE_MP_PUBLIC_KEY` no ambiente de build do site para carregar o formulário.</p>}
        </section>}
      </aside>
    </div>
  </section>
}

function PlayerPanel({ player, onRefresh }) {
  const [busy, setBusy] = useState(false)
  const [emailAddress, setEmailAddress] = useState(player.email || '')
  const [emailToken, setEmailToken] = useState('')
  const [emailCodeSent, setEmailCodeSent] = useState(false)
  const [emailVerified, setEmailVerified] = useState(Boolean(player.emailVerified))
  const [emailBusy, setEmailBusy] = useState(false)
  const [emailError, setEmailError] = useState('')
  const [emailNotice, setEmailNotice] = useState('')
  const date = value => value ? formatSiteDateTime(value) : 'Sem dados'
  const num = value => Number.isFinite(value) ? value.toLocaleString('pt-BR') : null
  const loc = player.lastLocation
  const synced = !!(player.lastSeenAt || player.lastLoginAt)
  const list = value => Array.isArray(value) ? value : []
  async function refresh() { setBusy(true); try { await onRefresh() } finally { setBusy(false) } }
  async function requestEmailCode(event) {
    event.preventDefault()
    setEmailBusy(true)
    setEmailError('')
    setEmailNotice('')
    try {
      const response = await fetch(api('/v1/site/auth/email-code/link/request'), {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailAddress }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        const messages = {
          invalid_email: 'Informe um endereço de e-mail válido.',
          email_already_verified: 'Esse e-mail já está confirmado.',
          email_in_use: 'Esse e-mail já pertence a outra conta.',
          email_code_cooldown: 'Aguarde um minuto antes de pedir outro código.',
          too_many_requests: 'Muitas solicitações. Aguarde antes de tentar novamente.',
          email_unavailable: 'Não foi possível enviar o e-mail agora. Tente novamente mais tarde.',
        }
        throw new Error(messages[data.error] || 'Não foi possível solicitar o código.')
      }
      setEmailCodeSent(true)
      setEmailNotice(data.message || 'Código enviado. Confira sua caixa de entrada.')
    } catch (error) {
      setEmailError(error.message || 'Não foi possível solicitar o código.')
    } finally { setEmailBusy(false) }
  }
  async function verifyEmailCode(event) {
    event.preventDefault()
    setEmailBusy(true)
    setEmailError('')
    setEmailNotice('')
    try {
      const response = await fetch(api('/v1/site/auth/email-code/link/verify'), {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailAddress, code: emailToken }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(response.status === 401 ? 'Código inválido ou expirado.' : 'Não foi possível confirmar o e-mail.')
      setEmailVerified(true)
      setEmailAddress(data.email)
      setEmailCodeSent(false)
      setEmailToken('')
      setEmailNotice('E-mail confirmado com sucesso.')
    } catch (error) {
      setEmailError(error.message || 'Não foi possível confirmar o e-mail.')
    } finally { setEmailBusy(false) }
  }
  return <section className="account-area section-wrap" id="conta">
    <div className="account-heading"><div><div className="section-kicker"><span>SEU PERFIL · SINCRONIZADO PELO SERVIDOR</span></div><h2>Olá, <span>{player.nick}</span>.</h2></div>
      <div className="profile-badges"><span className={player.online ? 'online-badge' : 'offline-badge'}><i />{player.online ? 'Online no servidor' : 'Offline'}</span><span className="vip-badge"><Crown size={15} /> {player.vip || 'Sem VIP'}</span><button className="refresh-button" onClick={refresh} disabled={busy}>{busy ? 'Pedindo dados ao servidor…' : 'Atualizar agora'}</button></div></div>
    {!synced && <p className="management-notice">Ainda não há dados deste jogador. Entre no servidor e faça login no jogo: o perfil é enviado automaticamente.</p>}
    <div className="account-grid">
      <article className="account-security-card">
        <div className="account-security-copy"><Shield /><div><strong>E-mail de segurança</strong><p>{emailVerified ? `${emailAddress} · confirmado` : player.emailRequired ? `Obrigatório até ${date(player.emailDeadline)}.` : 'Opcional. Confirme um e-mail para entrar também com código.'}</p></div></div>
        {!emailVerified && <form onSubmit={emailCodeSent ? verifyEmailCode : requestEmailCode}>
          <label>E-mail<input type="email" required maxLength={254} autoComplete="email" disabled={emailCodeSent || emailBusy} value={emailAddress} onChange={event => setEmailAddress(event.target.value)} placeholder="voce@exemplo.com" /></label>
          {emailCodeSent && <label>Código<input required inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" value={emailToken} onChange={event => setEmailToken(event.target.value)} /></label>}
          {emailError && <p className="login-error" role="alert">{emailError}</p>}
          {emailNotice && <p className="login-notice" role="status">{emailNotice}</p>}
          <div className="account-security-actions"><button className="button button-primary" disabled={emailBusy}>{emailBusy ? 'Aguarde…' : emailCodeSent ? 'Confirmar e-mail' : 'Enviar código'} <ChevronRight size={16} /></button>{emailCodeSent && <button type="button" className="admin-back" onClick={() => { setEmailCodeSent(false); setEmailToken(''); setEmailNotice('') }}>Alterar e-mail</button>}</div>
        </form>}
        {emailVerified && emailNotice && <p className="login-notice" role="status">{emailNotice}</p>}
      </article>
      <article className="profile-card"><span className="profile-avatar">{player.nick.replace(/^\./, '').slice(0, 1).toUpperCase()}</span><strong>{player.nick}</strong><small>Nível {player.level ?? 0} · {num(player.totalExperience) ?? 0} XP total · Sincronizado: {date(player.syncedAt)}</small></article>
      <article className="stat-card"><Coins /><span>Saldo</span><strong>{num(player.money) ? `${num(player.money)} moedas` : 'Não sincronizado'}</strong></article>
      <article className="stat-card"><Clock3 /><span>Último login</span><strong>{date(player.lastLoginAt)}</strong></article>
      <article className="stat-card"><MapPin /><span>Última localização</span><strong>{loc ? `${loc.world} · ${loc.x}, ${loc.y}, ${loc.z}` : 'Sem dados'}</strong></article>
      <article className="details-card"><Shield /><div><span>Vida e fome</span><p>{player.health != null ? `Vida ${player.health} · Fome ${player.food}` : 'Sem dados.'}</p></div></article>
      <article className="details-card"><Crown /><div><span>VIP</span><p>{player.vip ? `${player.vip}${player.vipExpiresAt ? ` · vence em ${date(player.vipExpiresAt)}` : ''}` : 'Sem VIP ativo.'}</p></div></article>
      <article className="inventory-card"><div className="inventory-title"><Backpack /><div><span>Inventário</span><small>Atualizado uma vez por dia e ao entrar; use “Atualizar agora” para o estado atual</small></div></div><InventoryGrid items={list(player.inventory)} order={[...Array(27).keys()].map(i => i + 9).concat([...Array(9).keys()])} /></article>
      <article className="inventory-card"><div className="inventory-title"><Backpack /><div><span>Baú do Ender</span></div></div><InventoryGrid items={list(player.enderChest)} order={[...Array(27).keys()]} /></article>
    </div>
  </section>
}

function InventoryGrid({ items, order }) {
  return <div className="minecraft-inventory">{order.map(slot => <InventorySlot key={slot} item={items.find(item => item.slot === slot)} />)}</div>
}

function InventorySlot({ item }) {
  if (!item) return <div className="inventory-slot" title="Slot vazio" />
  const type = String(item.type || '').replace(/^minecraft:/, '').toLowerCase()
  const label = item.name || type.replace(/_/g, ' ')
  const icon = /^[a-z0-9_]+$/.test(type) ? `${ITEM_ICON_BASE}${type}.png` : null
  return <div className="inventory-slot" title={`${label}${item.amount > 1 ? ` (${item.amount})` : ''}`}>
    <span className="inventory-item-fallback" aria-hidden="true">{type.slice(0, 2) || '?'}</span>
    {icon && <img className="minecraft-item" src={icon} alt={label} loading="lazy" decoding="async" draggable="false" onError={event => { event.currentTarget.style.display = 'none' }} />}
    {item.amount > 1 && <strong>{item.amount}</strong>}
  </div>
}

function OtpCodeInput({ value, onChange, hasError, shakeKey, onComplete }) {
  const inputs = useRef([])
  const digits = Array.from({ length: 6 }, (_, index) => value[index] || '')
  const complete = value.length === 6
  const [entered, setEntered] = useState(false)
  const [editing, setEditing] = useState(false)
  const merged = complete && !hasError && !editing

  useEffect(() => { if (!complete) setEditing(false) }, [complete])
  useEffect(() => { if (merged) onComplete?.() }, [merged])

  useEffect(() => {
    let secondFrame
    const firstFrame = requestAnimationFrame(() => { secondFrame = requestAnimationFrame(() => setEntered(true)) })
    inputs.current[0]?.focus()
    return () => { cancelAnimationFrame(firstFrame); if (secondFrame) cancelAnimationFrame(secondFrame) }
  }, [])

  function focusAt(index) {
    const target = inputs.current[Math.max(0, Math.min(5, index))]
    target?.focus()
    target?.select()
  }

  function fillFrom(start, raw) {
    const incoming = String(raw || '').replace(/\D/g, '').slice(0, 6 - start)
    if (!incoming) return
    const next = digits.slice()
    incoming.split('').forEach((digit, offset) => { next[start + offset] = digit })
    onChange(next.join('').slice(0, 6))
    focusAt(Math.min(5, start + incoming.length))
  }

  function handleChange(index, event) {
    const raw = event.target.value.replace(/\D/g, '')
    if (!raw) {
      const next = digits.slice(); next[index] = ''
      onChange(next.join(''))
      return
    }
    fillFrom(index, raw)
  }

  function handleKeyDown(index, event) {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      event.preventDefault()
      const next = digits.slice(); next[index - 1] = ''
      onChange(next.join(''))
      focusAt(index - 1)
    } else if (event.key === 'Delete') {
      const next = digits.slice(); next[index] = ''
      onChange(next.join(''))
    } else if (event.key === 'ArrowLeft') { event.preventDefault(); focusAt(index - 1) }
    else if (event.key === 'ArrowRight') { event.preventDefault(); focusAt(index + 1) }
    else if (event.key === 'Home') { event.preventDefault(); focusAt(0) }
    else if (event.key === 'End') { event.preventDefault(); focusAt(5) }
  }

  function handlePaste(event) {
    event.preventDefault()
    fillFrom(0, event.clipboardData.getData('text'))
  }

  return <fieldset className={`otp-field${entered ? ' is-entered' : ''}${complete ? ' is-complete' : ''}${merged ? ' is-merged' : ''}${hasError ? ' has-error' : ''}`}>
    <legend>Código de verificação</legend>
    <div className="otp-stage" key={shakeKey}>
      <div className="otp-dots" aria-hidden="true">
        {digits.map((digit, index) => <span key={index} style={{ '--i': index }} className={digit ? 'filled' : ''} />)}
      </div>
      <div className="otp-boxes" onPaste={handlePaste}>
        {digits.map((digit, index) => <span className={`otp-box${digit ? ' filled' : ''}`} key={index} style={{ '--i': index }}>
          <input
            ref={node => { inputs.current[index] = node }}
            name={index === 0 ? 'token' : undefined}
            value={digit}
            onChange={event => handleChange(index, event)}
            onKeyDown={event => handleKeyDown(index, event)}
            onFocus={event => event.target.select()}
            required
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={index === 0 ? 6 : 1}
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            aria-label={`Dígito ${index + 1} de 6 do código de verificação`}
            aria-invalid={hasError || undefined}
            aria-describedby="otp-hint otp-status"
          />
          <b className="otp-edge otp-edge-top" aria-hidden="true" /><b className="otp-edge otp-edge-right" aria-hidden="true" /><b className="otp-edge otp-edge-bottom" aria-hidden="true" /><b className="otp-edge otp-edge-left" aria-hidden="true" />
          <i aria-hidden="true" />
        </span>)}
      </div>
      <span className="otp-check" aria-hidden="true"><Check size={20} /></span>
    </div>
    <p className="otp-hint" id="otp-hint">{merged ? 'Código preenchido. Informe a senha administrativa para entrar.' : 'Digite os 6 dígitos enviados ao seu e-mail. Pode colar o código inteiro.'}</p>
    {merged && <button type="button" className="otp-edit" onClick={() => { setEditing(true); requestAnimationFrame(() => focusAt(5)) }}>Editar código</button>}
    <p className="otp-status" id="otp-status" role="status">{complete ? 'Código completo. Agora informe a senha administrativa.' : `${value.length} de 6 dígitos preenchidos.`}</p>
  </fieldset>
}

function AdminPanel() {
  const [checking, setChecking] = useState(true)
  const [configured, setConfigured] = useState(false)
  const [admin, setAdmin] = useState(null)
  const [step, setStep] = useState('credentials')
  const [setupRequired, setSetupRequired] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [form, setForm] = useState({ nick: '', serverPassword: '', token: '', adminPassword: '', confirmation: '' })
  const [tab, setTab] = useState('accounts')
  const [transactionAccess, setTransactionAccess] = useState({ canView: false, roles: [] })
  const [accounts, setAccounts] = useState([])
  const [roles, setRoles] = useState([])
  const [actions, setActions] = useState([])
  const [staff, setStaff] = useState([])
  const [emailPolicy, setEmailPolicy] = useState({ required: false, deadlineHours: 72 })
  const [search, setSearch] = useState('')
  const [reload, setReload] = useState(0)
  const [selectedAccount, setSelectedAccount] = useState(null)
  const [actionForm, setActionForm] = useState({ action: 'kick', reason: '', days: '', minutes: 30, roleId: '' })
  const [staffForm, setStaffForm] = useState({ nick: '', role: 'moderator' })
  const [temporaryPassword, setTemporaryPassword] = useState('')
  const [otpShake, setOtpShake] = useState(0)
  const adminPasswordRef = useRef(null)
  const focusAdminPassword = () => { window.setTimeout(() => adminPasswordRef.current?.focus(), 780) }

  useEffect(() => {
    let active = true
    Promise.all([
      fetch(api('/v1/site/admin/status')).then(response => response.ok ? response.json() : Promise.reject()),
      fetch(api('/v1/site/admin/me'), { credentials: 'include' }).then(response => response.ok ? response.json() : null).catch(() => null),
    ]).then(([status, session]) => {
      if (!active) return
      setConfigured(status.configured)
      setAdmin(session)
    }).catch(() => {
      if (active) setError('Não foi possível conectar à API.')
    }).finally(() => { if (active) setChecking(false) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!admin) return
    let active = true
    const query = encodeURIComponent(search.trim())
    Promise.all([
      fetch(api(`/v1/site/admin/accounts?search=${query}`), { credentials: 'include' }).then(response => response.ok ? response.json() : Promise.reject()),
      fetch(api('/v1/site/admin/roles'), { credentials: 'include' }).then(response => response.ok ? response.json() : Promise.reject()),
      fetch(api('/v1/site/admin/actions'), { credentials: 'include' }).then(response => response.ok ? response.json() : Promise.reject()),
      admin.role === 'owner' ? fetch(api('/v1/site/admin/staff'), { credentials: 'include' }).then(response => response.ok ? response.json() : Promise.reject()) : Promise.resolve(null),
      admin.role === 'owner' ? fetch(api('/v1/site/admin/security/email-policy'), { credentials: 'include' }).then(response => response.ok ? response.json() : Promise.reject()) : Promise.resolve(null),
    ]).then(([accountData, roleData, actionData, staffData, emailPolicyData]) => {
      if (!active) return
      setAccounts(accountData.accounts)
      setRoles(roleData.roles)
      setActions(actionData.actions)
      if (staffData) setStaff(staffData.staff)
      if (emailPolicyData) setEmailPolicy(emailPolicyData)
    }).catch(() => { if (active) setError('Não foi possível carregar os dados administrativos.') })
    return () => { active = false }
  }, [admin, search, reload])

  useEffect(() => {
    if (!admin) return
    let active = true
    fetch(api('/v1/site/admin/store/transactions/access'), { credentials: 'include' })
      .then(response => response.ok ? response.json() : Promise.reject())
      .then(data => { if (active) setTransactionAccess(data) })
      .catch(() => { if (active) setTransactionAccess({ canView: admin.role === 'owner', roles: [] }) })
    return () => { active = false }
  }, [admin])

  function update(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function requestToken(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const response = await fetch(api('/v1/site/admin/token'), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nick: form.nick, password: form.serverPassword }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(adminError(data.error))
      setSetupRequired(data.setupRequired)
      setStep('verification')
      setNotice(`Código enviado para ${data.emailHint}.`)
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível gerar o código.')
    } finally { setBusy(false) }
  }

  async function authenticate(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (setupRequired && form.adminPassword.length < 12) return setError('A senha administrativa precisa ter pelo menos 12 caracteres.')
    if (setupRequired && form.adminPassword === form.serverPassword) return setError('A senha administrativa deve ser diferente da senha do servidor.')
    if (setupRequired && form.adminPassword !== form.confirmation) return setError('As senhas administrativas não coincidem.')

    setBusy(true)
    try {
      const path = setupRequired ? '/v1/site/admin/setup' : '/v1/site/admin/login'
      const response = await fetch(api(path), {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nick: form.nick, password: form.serverPassword, token: form.token, adminPassword: form.adminPassword }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(adminError(data.error))
      setConfigured(true)
      setAdmin({ nick: data.nick, role: data.role })
      setForm({ nick: '', serverPassword: '', token: '', adminPassword: '', confirmation: '' })
    } catch (authError) {
      setOtpShake(current => current + 1)
      setError(authError.message || 'Não foi possível autenticar.')
    } finally { setBusy(false) }
  }

  async function logout() {
    await fetch(api('/v1/site/admin/logout'), { method: 'POST', credentials: 'include' }).catch(() => {})
    setAdmin(null)
    setStep('credentials')
    setForm({ nick: '', serverPassword: '', token: '', adminPassword: '', confirmation: '' })
  }

  async function submitAccountAction(event) {
    event.preventDefault()
    if (!selectedAccount) return
    setBusy(true)
    setError('')
    setNotice('')
    setTemporaryPassword('')
    if (['ban', 'unban', 'reset_password'].includes(actionForm.action)
      && !window.confirm(`Confirmar ${actionLabel(actionForm.action).toLowerCase()} de ${selectedAccount.nick}?`)) {
      setBusy(false)
      return
    }
    try {
      const response = await fetch(api(`/v1/site/admin/accounts/${encodeURIComponent(selectedAccount.nick)}/actions`), {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(actionForm),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(adminError(data.error))
      if (data.temporaryPassword) {
        setTemporaryPassword(data.temporaryPassword)
        setNotice(`Senha temporária de ${selectedAccount.nick}; ela só será exibida agora.`)
      } else {
        setNotice(`${actionLabel(actionForm.action)} enviado para a fila do servidor.`)
      }
      setReload(value => value + 1)
      if (!data.temporaryPassword) setSelectedAccount(null)
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível executar a ação.')
    } finally { setBusy(false) }
  }

  async function inviteStaff(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const response = await fetch(api('/v1/site/admin/staff'), {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(staffForm),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(adminError(data.error))
      setStaffForm({ nick: '', role: 'moderator' })
      setNotice(`${data.nick} convidado como ${staffRoleLabel(data.role)}.`)
      setReload(value => value + 1)
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível convidar esse membro.')
    } finally { setBusy(false) }
  }

  async function changeStaffRole(member, role) {
    if (!window.confirm(`Alterar o papel de ${member.nick} para ${staffRoleLabel(role)}? A sessão atual será encerrada.`)) return
    const response = await fetch(api(`/v1/site/admin/staff/${encodeURIComponent(member.nick)}`), {
      method: 'PATCH', credentials: 'include', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) return setError(adminError(data.error))
    setNotice(`Papel de ${member.nick} atualizado.`)
    setReload(value => value + 1)
  }

  async function removeStaff(member) {
    if (!window.confirm(`Revogar o acesso administrativo de ${member.nick}?`)) return
    const response = await fetch(api(`/v1/site/admin/staff/${encodeURIComponent(member.nick)}`), { method: 'DELETE', credentials: 'include' })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) return setError(adminError(data.error))
    setNotice(`Acesso de ${member.nick} revogado.`)
    setReload(value => value + 1)
  }

  async function saveEmailPolicy(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const response = await fetch(api('/v1/site/admin/security/email-policy'), {
        method: 'PATCH', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emailPolicy),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(adminError(data.error))
      setEmailPolicy({ required: data.required, deadlineHours: data.deadlineHours })
      setNotice('Política de e-mail atualizada.')
    } catch (requestError) {
      setError(requestError.message || 'Não foi possível salvar a política.')
    } finally { setBusy(false) }
  }

  async function copyTemporaryPassword() {
    try {
      await navigator.clipboard.writeText(temporaryPassword)
      setNotice('Senha temporária copiada.')
    } catch {
      window.prompt('Copie a senha temporária:', temporaryPassword)
    }
  }

  if (checking) return <section className="account-gate section-wrap"><span className="login-mark"><LockKeyhole size={24} /></span><p>Verificando acesso administrativo…</p></section>

  if (admin) return <section className="admin-session section-wrap">
    <div className="admin-session-heading"><div><div className="section-kicker"><span>ABYSSAL NEXORIA · ADMINISTRAÇÃO</span></div><h1>Painel <span>administrativo.</span></h1></div><button className="refresh-button" onClick={logout}><LogOut size={15} /> Sair</button></div>
    <div className="admin-session-panel"><span className="login-mark"><Shield size={22} /></span><div><strong>{admin.nick}</strong><small>{staffRoleLabel(admin.role || 'owner')}</small></div><span className="admin-session-status">Autenticado</span></div>
    <nav className="admin-tabs" aria-label="Seções administrativas">
      {[['accounts', 'Contas'], ['actions', 'Atividades'], ...(transactionAccess.canView ? [['transactions', 'Transações'], ['finance', 'Financeiro']] : []), ...(['owner', 'admin'].includes(admin.role) ? [['store', 'Loja']] : []), ...(admin.role === 'owner' ? [['staff', 'Equipe'], ['security', 'Segurança']] : [])].map(([key, label]) => <button key={key} className={tab === key ? 'admin-tab active' : 'admin-tab'} onClick={() => setTab(key)}>{label}</button>)}
    </nav>
    {error && <p className="login-error" role="alert">{error}</p>}
    {notice && <p className="admin-notice" role="status">{notice}</p>}
    {temporaryPassword && <div className="admin-temporary-password"><code>{temporaryPassword}</code><button className="refresh-button" onClick={copyTemporaryPassword}><Copy size={14} /> Copiar</button><button className="admin-dismiss" onClick={() => setTemporaryPassword('')} aria-label="Ocultar senha"><X size={15} /></button></div>}
    {tab === 'transactions' && transactionAccess.canView && <StoreTransactions admin={admin} access={transactionAccess} onAccessChange={setTransactionAccess} />}
    {tab === 'finance' && transactionAccess.canView && <StoreFinance />}
    {tab === 'store' && ['owner', 'admin'].includes(admin.role) && <StoreEditor />}
    {tab === 'accounts' && <div className="admin-workspace">
      <div className="admin-toolbar"><label>Buscar conta<input value={search} onChange={event => setSearch(event.target.value)} placeholder="Nick do servidor" /></label><button className="refresh-button" onClick={() => setReload(value => value + 1)}>Atualizar</button></div>
      <div className="admin-account-list">{accounts.map(account => <article className="admin-account-row" key={account.id}>
        <div><strong>{account.nick}</strong><small>{account.profile?.online ? 'Online' : 'Offline'} · {account.profile?.level != null ? `Nível ${account.profile.level}` : 'Sem perfil sincronizado'}</small></div>
        <div><small>{account.uuid || 'UUID pendente'}</small><small>{account.updatedAt ? `Sincronizado ${formatSiteDateTime(account.updatedAt)}` : 'Nunca sincronizado'}</small></div>
        <button className="refresh-button" onClick={() => { setSelectedAccount(account); setActionForm({ action: 'kick', reason: '', days: '', minutes: 30, roleId: roles[0]?.id || '' }); setTemporaryPassword('') }}>Gerenciar</button>
      </article>)}{accounts.length === 0 && <p className="admin-empty">Nenhuma conta encontrada.</p>}</div>
      {selectedAccount && <form className="admin-action-form" onSubmit={submitAccountAction}>
        <div className="admin-form-heading"><div><span>AÇÃO PARA</span><strong>{selectedAccount.nick}</strong></div><button type="button" className="admin-dismiss" onClick={() => setSelectedAccount(null)} aria-label="Fechar"><X size={16} /></button></div>
        <label>Ação<select value={actionForm.action} onChange={event => setActionForm(current => ({ ...current, action: event.target.value }))}>
          {staffActions(admin.role).map(value => <option key={value} value={value}>{actionLabel(value)}</option>)}
        </select></label>
        {['ban', 'kick', 'mute', 'warn'].includes(actionForm.action) && <label>Motivo<textarea required maxLength={200} value={actionForm.reason} onChange={event => setActionForm(current => ({ ...current, reason: event.target.value }))} rows={2} /></label>}
        {actionForm.action === 'ban' && <label>Duração em dias <small>(vazio = permanente)</small><input type="number" min="1" max="3650" value={actionForm.days} onChange={event => setActionForm(current => ({ ...current, days: event.target.value }))} /></label>}
        {actionForm.action === 'mute' && <label>Duração em minutos<input type="number" required min="1" max="525600" value={actionForm.minutes} onChange={event => setActionForm(current => ({ ...current, minutes: event.target.value }))} /></label>}
        {actionForm.action === 'set_role' && <label>Cargo<select required value={actionForm.roleId} onChange={event => setActionForm(current => ({ ...current, roleId: event.target.value }))}><option value="">Selecione</option>{roles.map(role => <option key={role.id} value={role.id}>{role.name} · {role.group}</option>)}</select></label>}
        <div className="admin-form-actions"><button className="button button-primary" type="submit" disabled={busy || (actionForm.action === 'set_role' && roles.length === 0)}>{busy ? 'Enviando…' : actionLabel(actionForm.action)} <ChevronRight size={17} /></button><button type="button" className="admin-back" onClick={() => setSelectedAccount(null)}>Cancelar</button></div>
      </form>}
    </div>}
    {tab === 'actions' && <div className="admin-workspace"><div className="admin-toolbar"><strong>Fila e histórico recente</strong><button className="refresh-button" onClick={() => setReload(value => value + 1)}>Atualizar</button></div><div className="admin-action-list">{actions.map(action => <article className="admin-action-row" key={action.id}><div><strong>{actionLabel(action.action)} · {action.nick}</strong><small>Por {action.actor} · {formatSiteDateTime(action.createdAt)}</small></div><span className={`admin-action-status ${action.status}`}>{action.status === 'done' ? 'Concluída' : action.status === 'error' ? 'Falhou' : 'Pendente'}</span><small>{action.result || ''}</small></article>)}{actions.length === 0 && <p className="admin-empty">Nenhuma ação registrada.</p>}</div></div>}
    {tab === 'staff' && admin.role === 'owner' && <div className="admin-workspace">
      <form className="admin-role-form" onSubmit={inviteStaff}><label>Nick cadastrado no servidor<input required pattern="\.?[A-Za-z0-9_]{3,16}" value={staffForm.nick} onChange={event => setStaffForm(current => ({ ...current, nick: event.target.value }))} placeholder="Nick exato da conta" /></label><label>Papel<select value={staffForm.role} onChange={event => setStaffForm(current => ({ ...current, role: event.target.value }))}><option value="admin">Administrador</option><option value="moderator">Moderador</option><option value="helper">Ajudante</option></select></label><button className="button button-primary" type="submit" disabled={busy}>Convidar <ChevronRight size={17} /></button></form>
      <div className="admin-staff-list">{staff.map(member => <article className="admin-staff-row" key={member.nick}><div><strong>{member.nick}</strong><small>{member.emailVerified ? 'E-mail confirmado' : 'E-mail pendente · prazo de 72h'} · {member.configured ? 'Acesso configurado' : 'Aguardando primeiro acesso'}</small></div><select aria-label={`Papel de ${member.nick}`} value={member.role} onChange={event => changeStaffRole(member, event.target.value)}><option value="admin">Administrador</option><option value="moderator">Moderador</option><option value="helper">Ajudante</option></select><button className="admin-dismiss" onClick={() => removeStaff(member)} aria-label={`Revogar acesso de ${member.nick}`} title="Revogar acesso"><X size={16} /></button></article>)}{staff.length === 0 && <p className="admin-empty">Nenhum membro convidado.</p>}</div>
    </div>}
    {tab === 'security' && admin.role === 'owner' && <div className="admin-workspace">
      <form className="admin-email-policy" onSubmit={saveEmailPolicy}>
        <label className="admin-email-policy-toggle"><input type="checkbox" checked={emailPolicy.required} onChange={event => setEmailPolicy(current => ({ ...current, required: event.target.checked }))} /><span><strong>Exigir e-mail confirmado de todos os usuários</strong><small>Usuários comuns podem manter o e-mail opcional quando esta opção estiver desativada. Equipe administrativa continua obrigada.</small></span></label>
        <label>Prazo para cadastro (horas)<input type="number" min="1" max="720" required value={emailPolicy.deadlineHours} onChange={event => setEmailPolicy(current => ({ ...current, deadlineHours: Number(event.target.value) }))} /></label>
        <p>O prazo começa na ativação da política para contas existentes e na criação da conta para novos usuários. Cargos administrativos têm prazo próprio de 72 horas.</p>
        <button className="button button-primary" disabled={busy}>{busy ? 'Salvando…' : 'Salvar política'} <Save size={15} /></button>
      </form>
    </div>}
  </section>

  return <section className="admin-gate section-wrap">
    <div className="login-card admin-access">
      <span className="login-mark"><LockKeyhole size={24} /></span>
      <p className="section-kicker">{configured ? 'ACESSO RESTRITO' : 'CONFIGURAÇÃO INICIAL DO PROPRIETÁRIO'}</p>
      <h2>{step === 'verification' ? (setupRequired ? 'Configurar acesso.' : 'Verificar acesso.') : <>Painel <span>administrativo.</span></>}</h2>
      {step === 'credentials' ? <form onSubmit={requestToken}>
        <label>Nick do servidor<input name="nick" value={form.nick} onChange={update} required autoComplete="username" /></label>
        <label>Senha do servidor<input name="serverPassword" type="password" value={form.serverPassword} onChange={update} required autoComplete="current-password" /></label>
        <button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Validando…' : 'Gerar código de acesso'} <ChevronRight size={17} /></button>
      </form> : <form onSubmit={authenticate}>
        <OtpCodeInput value={form.token} onChange={token => { setForm(current => ({ ...current, token })); if (error) setError('') }} hasError={Boolean(error && /código/i.test(error))} shakeKey={otpShake} onComplete={focusAdminPassword} />
        <label>Senha administrativa<input ref={adminPasswordRef} name="adminPassword" type="password" value={form.adminPassword} onChange={update} required minLength={setupRequired ? 12 : 1} autoComplete={setupRequired ? 'new-password' : 'current-password'} /></label>
        {setupRequired && <label>Confirme a senha administrativa<input name="confirmation" type="password" value={form.confirmation} onChange={update} required minLength={12} autoComplete="new-password" /></label>}
        <button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Validando…' : setupRequired ? 'Criar acesso administrativo' : 'Entrar'} <ChevronRight size={17} /></button>
        <button className="admin-back" type="button" onClick={() => { setStep('credentials'); setError(''); setNotice('') }}>Voltar</button>
      </form>}
      {notice && <p className="admin-notice" role="status">{notice}</p>}
      {error && <p className="login-error" role="alert">{error}</p>}
    </div>
  </section>
}

function StoreTransactions({ admin, access, onAccessChange }) {
  const [orders, setOrders] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [clearing, setClearing] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [revision, setRevision] = useState(0)
  const [siteNow, setSiteNow] = useState(Date.now())
  const hasExpiringOrders = orders.some(order => order.status === 'pending' && Number(order.expiresAt) > 0)

  useEffect(() => {
    if (!hasExpiringOrders) return
    const timer = window.setInterval(() => setSiteNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [hasExpiringOrders])

  useEffect(() => {
    if (!hasExpiringOrders) return
    let active = true
    const refresh = async () => {
      const response = await fetch(api(`/v1/site/admin/store/transactions?status=${filter}`), { credentials: 'include' }).catch(() => null)
      if (!response?.ok) return
      const data = await response.json().catch(() => null)
      if (active && data?.orders) setOrders(data.orders)
    }
    const timer = window.setInterval(refresh, 15000)
    return () => { active = false; window.clearInterval(timer) }
  }, [hasExpiringOrders, filter])
  const isOwner = admin.role === 'owner'

  useEffect(() => {
    let active = true
    setLoading(true)
    fetch(api(`/v1/site/admin/store/transactions?status=${filter}`), { credentials: 'include' })
      .then(response => response.ok ? response.json() : Promise.reject())
      .then(data => { if (active) setOrders(data.orders) })
      .catch(() => { if (active) setError('Não foi possível carregar as transações.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [filter, revision])

  const money = cents => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  const date = value => formatSiteDateTime(value)
  const statusLabel = status => ({ pending: 'Iniciada · pendente', paid: 'Finalizada · paga', failed: 'Não concluída' })[status] || status
  const deliveryLabel = status => ({ delivered: 'Entregue', partial: 'Parcial', pending: 'Aguardando entrega', not_paid: 'Não paga', failed: 'Falha na entrega' })[status] || status
  const paymentLabel = order => {
    const method = order.paymentMethodId?.toLowerCase()
    if (method === 'pix') return 'Pix'
    if (method) return `${order.paymentType || 'Cartão'} · ${order.paymentMethodId}`
    return 'Não informado'
  }

  async function saveAccess(role, canView) {
    const roles = access.roles.filter(item => item.canView).map(item => item.role)
    const nextRoles = canView ? [...new Set([...roles, role])] : roles.filter(item => item !== role)
    const previousAccess = access
    onAccessChange({ canView: true, roles: access.roles.map(item => ({ ...item, canView: nextRoles.includes(item.role) })) })
    setBusy(true); setError(''); setNotice('Salvando permissões…')
    try {
      const response = await fetch(api('/v1/site/admin/store/transactions/access'), {
        method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roles: nextRoles }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error('Não foi possível atualizar as permissões.')
      const updated = { canView: true, roles: data.roles }
      onAccessChange(updated)
      setNotice('Permissões das transações atualizadas.')
    } catch (requestError) { onAccessChange(previousAccess); setNotice(''); setError(requestError.message) } finally { setBusy(false) }
  }

  async function clearTransactions() {
    const confirmed = window.confirm('Remover do histórico todas as transações pagas e não concluídas? Pedidos Pix ainda pendentes serão preservados, assim como a fila de entrega dos produtos.')
    if (!confirmed) return
    setClearing(true); setError(''); setNotice('')
    try {
      const response = await fetch(api('/v1/site/admin/store/transactions'), { method: 'DELETE', credentials: 'include' })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error('Não foi possível limpar as transações.')
      setNotice(`${data.deleted} transações removidas. ${data.pendingPreserved} pedidos pendentes foram preservados.`)
      setRevision(value => value + 1)
    } catch (requestError) { setError(requestError.message) } finally { setClearing(false) }
  }

  return <div className="admin-workspace transaction-workspace">
    {isOwner && <section className="transaction-access"><div><strong>Acesso às transações</strong><small>Escolha quais papéis administrativos podem consultar dados de compras.</small></div>
      <div className="transaction-access-options">{access.roles.map(item => <label key={item.role}><input type="checkbox" checked={item.canView} disabled={busy} onChange={event => saveAccess(item.role, event.target.checked)} />{staffRoleLabel(item.role)}</label>)}</div>
    </section>}
    <div className="transaction-toolbar"><label>Status<select value={filter} onChange={event => setFilter(event.target.value)}><option value="all">Todas</option><option value="pending">Iniciadas / pendentes</option><option value="paid">Finalizadas / pagas</option><option value="failed">Não concluídas</option></select></label><div className="transaction-toolbar-actions"><button className="refresh-button" onClick={() => setRevision(value => value + 1)}><RefreshCw size={14} /> Atualizar</button>{isOwner && <button className="transaction-clear-button" onClick={clearTransactions} disabled={clearing}><Trash2 size={14} />{clearing ? 'Limpando…' : 'Limpar transações'}</button>}</div></div>
    {error && <p className="login-error" role="alert">{error}</p>}{notice && <p className="admin-notice" role="status">{notice}</p>}
    {loading ? <LoadingRows label="Carregando transações" /> : orders.length ? <div className="transaction-table-wrap"><table className="transaction-table"><thead><tr><th>Pedido / jogador</th><th>Data e hora</th><th>Valor</th><th>Pagamento</th><th>Status</th><th>Entrega</th><th>Produtos</th></tr></thead><tbody>{orders.map(order => <tr key={order.id}>
      <td><strong>{order.player}</strong><small title={order.id}>{order.id.slice(0, 8)}</small></td>
      <td><span>{date(order.createdAt)}</span><small>Atualizado {date(order.updatedAt)}</small></td>
      <td><strong>{money(order.amountCents)}</strong></td>
      <td><span>{paymentLabel(order)}</span><small>{order.paymentId ? `ID ${order.paymentId}` : 'Sem ID de pagamento'}</small></td>
      <td><span className={`transaction-status ${order.status}`}>{statusLabel(order.status)}</span>{order.status === 'pending' && Number(order.expiresAt) > 0 && <small className={`transaction-expiry ${Number(order.expiresAt) <= siteNow ? 'expired' : ''}`}>{Number(order.expiresAt) <= siteNow ? 'Expirado; removendo…' : `QR expira em ${formatCountdown(Math.ceil((Number(order.expiresAt) - siteNow) / 1000))}`}</small>}</td>
      <td><span className={`transaction-delivery ${order.deliveryStatus}`}>{deliveryLabel(order.deliveryStatus)}</span></td>
      <td>{order.items.map(item => <div className="transaction-item" key={`${order.id}-${item.productId}`}><span>{item.name} × {item.quantity}</span><small>{deliveryLabel(item.deliveryStatus)} · {money(item.priceCents * item.quantity)}</small></div>)}</td>
    </tr>)}</tbody></table></div> : <p className="admin-empty">Nenhuma transação neste filtro.</p>}
  </div>
}

function StoreFinance() {
  const [month, setMonth] = useState(currentBrasiliaMonth)
  const [report, setReport] = useState({ summary: null, sales: [], expenses: [] })
  const [expenseForm, setExpenseForm] = useState({ expenseDate: currentBrasiliaDate(), category: '', description: '', amount: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    fetch(api(`/v1/site/admin/store/finance?month=${encodeURIComponent(month)}`), { credentials: 'include' })
      .then(response => response.ok ? response.json() : Promise.reject())
      .then(data => { if (active) setReport(data) })
      .catch(() => { if (active) setError('Não foi possível carregar o fechamento mensal.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [month, revision])

  const money = cents => (Number(cents || 0) / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  const expenseDateLabel = value => {
    const instant = brasiliaDate(`${value}T12:00:00-03:00`)
    return instant ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeZone: 'America/Sao_Paulo' }).format(instant) : '—'
  }

  async function saveExpense(event) {
    event.preventDefault()
    const amountCents = Math.round(Number(expenseForm.amount.replace(',', '.')) * 100)
    if (!Number.isSafeInteger(amountCents) || amountCents < 1) return setError('Informe um valor válido para a despesa.')
    setSaving(true); setError(''); setNotice('')
    try {
      const response = await fetch(api('/v1/site/admin/store/finance/expenses'), {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...expenseForm, amountCents }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error === 'invalid_expense' ? 'Confira data, categoria, descrição e valor da despesa.' : 'Não foi possível registrar a despesa.')
      setExpenseForm(current => ({ ...current, category: '', description: '', amount: '' }))
      setNotice('Despesa registrada no caixa do mês.')
      setRevision(value => value + 1)
    } catch (requestError) { setError(requestError.message) } finally { setSaving(false) }
  }

  async function removeExpense(expense) {
    if (!window.confirm(`Excluir a despesa “${expense.description}” de ${money(expense.amountCents)}?`)) return
    setDeletingId(expense.id); setError(''); setNotice('')
    try {
      const response = await fetch(api(`/v1/site/admin/store/finance/expenses/${expense.id}`), { method: 'DELETE', credentials: 'include' })
      if (!response.ok) throw new Error('Não foi possível excluir a despesa.')
      setNotice('Despesa excluída e registrada na auditoria.')
      setRevision(value => value + 1)
    } catch (requestError) { setError(requestError.message) } finally { setDeletingId(null) }
  }

  const summary = report.summary || { incomeCents: 0, expenseCents: 0, balanceCents: 0, salesCount: 0, expenseCount: 0 }
  const monthLabel = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' }).format(new Date(`${month}-15T12:00:00-03:00`))

  return <div className="admin-workspace finance-workspace">
    <div className="finance-toolbar"><div><strong>Caixa do servidor</strong><small>Fechamento mensal de entradas e saídas.</small></div><label>Mês de referência<input type="month" value={month} onChange={event => setMonth(event.target.value)} /></label></div>
    {error && <p className="login-error" role="alert">{error}</p>}{notice && <p className="admin-notice" role="status">{notice}</p>}
    <div className="finance-summary" aria-label={`Resumo financeiro de ${monthLabel}`}>
      <article><span>Entradas de vendas</span><strong>{money(summary.incomeCents)}</strong><small>{summary.salesCount} pedidos pagos</small></article>
      <article><span>Despesas do servidor</span><strong>{money(summary.expenseCents)}</strong><small>{summary.expenseCount} lançamentos</small></article>
      <article className={summary.balanceCents < 0 ? 'negative' : 'positive'}><span>{summary.balanceCents < 0 ? 'Faltou no caixa' : 'Saldo do mês'}</span><strong>{money(Math.abs(summary.balanceCents))}</strong><small>{summary.balanceCents < 0 ? 'Saídas acima das entradas' : 'Entradas menos despesas'}</small></article>
    </div>
    <section className="finance-section"><div className="finance-section-heading"><div><h2>Registrar despesa</h2><p>Competência considerada pelo calendário de Brasília.</p></div></div>
      <form className="finance-expense-form" onSubmit={saveExpense}>
        <label>Data<input type="date" required value={expenseForm.expenseDate} onChange={event => setExpenseForm(current => ({ ...current, expenseDate: event.target.value }))} /></label>
        <label>Categoria<input required minLength={2} maxLength={40} value={expenseForm.category} onChange={event => setExpenseForm(current => ({ ...current, category: event.target.value }))} placeholder="Hospedagem, domínio…" /></label>
        <label>Descrição<input required minLength={2} maxLength={180} value={expenseForm.description} onChange={event => setExpenseForm(current => ({ ...current, description: event.target.value }))} placeholder="Ex.: mensalidade do servidor" /></label>
        <label>Valor (R$)<input required type="number" min="0.01" max="10000000" step="0.01" value={expenseForm.amount} onChange={event => setExpenseForm(current => ({ ...current, amount: event.target.value }))} /></label>
        <button className="button button-primary" disabled={saving}>{saving ? 'Registrando…' : 'Adicionar despesa'} <Plus size={16} /></button>
      </form>
    </section>
    <div className="finance-ledgers">
      <section className="finance-section"><div className="finance-section-heading"><div><h2>Vendas pagas</h2><p>{monthLabel}</p></div></div>
        {loading ? <LoadingRows label="Carregando fechamento" /> : report.sales.length ? <div className="finance-entry-list">{report.sales.map(sale => <article key={sale.id}><div><strong>{sale.player}</strong><small>{formatSiteDateTime(sale.paidAt)} · {sale.paymentMethodId === 'pix' ? 'Pix' : sale.paymentMethodId || 'Meio não informado'}</small></div><strong>{money(sale.amountCents)}</strong></article>)}</div> : <p className="admin-empty">Nenhuma venda paga neste mês.</p>}
      </section>
      <section className="finance-section"><div className="finance-section-heading"><div><h2>Despesas registradas</h2><p>{monthLabel}</p></div></div>
        {loading ? <LoadingRows label="Carregando fechamento" /> : report.expenses.length ? <div className="finance-entry-list">{report.expenses.map(expense => <article key={expense.id}><div><strong>{expense.description}</strong><small>{expense.category} · {expenseDateLabel(expense.expenseDate)} · Por {expense.createdBy}</small></div><strong>{money(expense.amountCents)}</strong><button className="finance-expense-delete" onClick={() => removeExpense(expense)} disabled={deletingId === expense.id} aria-label={`Excluir despesa ${expense.description}`} title="Excluir despesa"><Trash2 size={15} /></button></article>)}</div> : <p className="admin-empty">Nenhuma despesa neste mês.</p>}
      </section>
    </div>
  </div>
}

const VIP_DURATION_PRESETS = [7, 15, 30, 60, 90, 180, 365]
const emptyProductForm = (categoryId = '') => ({
  name: '', description: '', categoryId: String(categoryId || ''), price: '', productType: 'vip',
  vipGroup: '', durationPreset: '30', durationDays: '30', productCode: '', deliveryQuantity: '1',
  permanentItemsPrice: '', active: true,
})
const durationPresetFor = days => {
  if (days == null || days === '') return 'permanent'
  return VIP_DURATION_PRESETS.includes(Number(days)) ? String(Number(days)) : 'custom'
}
const normalizeStorePrice = value => {
  const raw = String(value || '').trim().replace(/\s/g, '')
  return raw.includes(',') ? raw.replace(/\./g, '').replace(',', '.') : raw
}
const parseStorePrice = value => {
  const normalized = normalizeStorePrice(value)
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(normalized)) return null
  const cents = Math.round(Number(normalized) * 100)
  return Number.isSafeInteger(cents) ? cents : null
}

function StoreEditor() {
  const [catalog, setCatalog] = useState({ categories: [], products: [] })
  const [editorMode, setEditorMode] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [categoryForm, setCategoryForm] = useState({ id: null, name: '' })
  const [productForm, setProductForm] = useState(() => emptyProductForm())
  const [luckPerms, setLuckPerms] = useState({ status: 'loading', groups: [], syncedAt: null })
  const [showProductErrors, setShowProductErrors] = useState(false)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [revision, setRevision] = useState(0)
  const [luckPermsRevision, setLuckPermsRevision] = useState(0)
  const productFormRef = useRef(null)

  useEffect(() => {
    let active = true
    fetch(api('/v1/site/admin/store'), { credentials: 'include' }).then(response => response.ok ? response.json() : Promise.reject())
      .then(data => { if (active) setCatalog(data) })
      .catch(() => { if (active) setError('Não foi possível carregar o catálogo administrativo.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [revision])

  useEffect(() => {
    if (!productForm.categoryId && catalog.categories.length)
      setProductForm(current => current.categoryId ? current : { ...current, categoryId: String(catalog.categories[0].id) })
  }, [catalog.categories, productForm.categoryId])

  useEffect(() => {
    let active = true
    setLuckPerms(current => ({ ...current, status: 'loading' }))
    fetch(api('/v1/site/admin/luckperms/groups'), { credentials: 'include' })
      .then(async response => {
        const data = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(data.error || 'luckperms_unavailable')
        return data
      })
      .then(data => {
        if (!active) return
        const groups = [...new Set((Array.isArray(data.groups) ? data.groups : [])
          .map(group => String(typeof group === 'string' ? group : group?.name || '').trim())
          .filter(group => group && group.toLowerCase() !== 'default'))]
          .sort((a, b) => a.localeCompare(b, 'pt-BR'))
        setLuckPerms({
          status: data.available && groups.length ? 'synced' : 'unavailable',
          groups: data.available ? groups : [],
          syncedAt: data.syncedAt || null,
        })
      })
      .catch(() => { if (active) setLuckPerms({ status: 'unavailable', groups: [], syncedAt: null }) })
    return () => { active = false }
  }, [luckPermsRevision])

  const isVip = productForm.productType === 'vip'
  const luckPermsSynced = luckPerms.status === 'synced' && luckPerms.groups.length > 0
  const vipGroup = productForm.vipGroup.trim().toLowerCase()
  const vipDurationDays = productForm.durationPreset === 'permanent'
    ? null
    : productForm.durationPreset === 'custom'
      ? (/^\d+$/.test(String(productForm.durationDays).trim()) ? Number(productForm.durationDays) : NaN)
      : Number(productForm.durationPreset)
  const priceCents = parseStorePrice(productForm.price)
  const permanentItemsPriceCents = productForm.permanentItemsPrice.trim() === '' ? 0 : parseStorePrice(productForm.permanentItemsPrice)
  const productErrors = {}
  if (productForm.name.trim().length < 2 || productForm.name.trim().length > 80)
    productErrors.name = 'Informe um nome com 2 a 80 caracteres, como ele aparecerá na loja.'
  if (!productForm.categoryId || !catalog.categories.some(item => String(item.id) === String(productForm.categoryId)))
    productErrors.categoryId = catalog.categories.length ? 'Selecione a categoria onde este produto aparecerá.' : 'Crie uma categoria antes de cadastrar o produto.'
  if (priceCents == null || priceCents < 100 || priceCents > 100000000)
    productErrors.price = 'Informe um preço válido a partir de R$ 1,00 (ex.: 29,90).'
  if (isVip) {
    if (!vipGroup) productErrors.vipGroup = 'Selecione o cargo LuckPerms que o comprador receberá.'
    else if (!/^[a-z0-9._-]{1,64}$/.test(vipGroup) || vipGroup === 'default')
      productErrors.vipGroup = 'Use apenas letras, números, ponto, hífen ou underline (sem espaços); “default” não é um VIP.'
    else if (luckPermsSynced && !luckPerms.groups.some(group => group.toLowerCase() === vipGroup))
      productErrors.vipGroup = 'Esse cargo não está na lista sincronizada do LuckPerms. Escolha um cargo da lista.'
    if (productForm.durationPreset !== 'permanent'
      && (!Number.isSafeInteger(vipDurationDays) || vipDurationDays < 1 || vipDurationDays > 3650))
      productErrors.durationDays = 'Informe uma duração inteira entre 1 e 3650 dias, ou escolha Permanente.'
    if (permanentItemsPriceCents == null || permanentItemsPriceCents < 0 || permanentItemsPriceCents > 100000000)
      productErrors.permanentItemsPrice = 'Informe um adicional válido (ex.: 9,90) ou deixe vazio.'
  } else {
    const codePattern = productForm.productType === 'key' ? /^[A-Za-z0-9_-]{2,32}$/ : /^[A-Za-z0-9_]{2,24}$/
    if (!codePattern.test(productForm.productCode.trim()))
      productErrors.productCode = productForm.productType === 'key'
        ? 'Informe o ID da crate com 2 a 32 caracteres (letras, números, hífen ou underline).'
        : 'Informe o ID do kit com 2 a 24 caracteres (letras, números ou underline).'
    const quantity = Number(productForm.deliveryQuantity)
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 64)
      productErrors.deliveryQuantity = 'Informe uma quantidade inteira entre 1 e 64 por unidade comprada.'
  }
  const vipCommandGroup = vipGroup && !productErrors.vipGroup ? vipGroup : '<grupo>'
  const vipCommand = productForm.durationPreset === 'permanent'
    ? `lp user <comprador> parent add ${vipCommandGroup}`
    : `lp user <comprador> parent addtemp ${vipCommandGroup} ${Number.isSafeInteger(vipDurationDays) && vipDurationDays >= 1 && vipDurationDays <= 3650 ? vipDurationDays : '<dias>'}d`
  const vipDurationLabel = productForm.durationPreset === 'permanent'
    ? 'Permanente — sem expiração'
    : Number.isSafeInteger(vipDurationDays) && vipDurationDays >= 1
      ? `${vipDurationDays} ${vipDurationDays === 1 ? 'dia' : 'dias'} a partir da entrega`
      : 'Defina a duração para ver o tempo do VIP'
  const money = cents => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  const fieldError = field => showProductErrors ? productErrors[field] : ''

  function updateProductForm(patch) {
    setProductForm(current => ({ ...current, ...patch }))
  }

  function resetProductForm() {
    setEditingProduct(null)
    setShowProductErrors(false)
    setProductForm(emptyProductForm(catalog.categories[0]?.id || ''))
  }

  async function send(path, method, body) {
    const response = await fetch(api(path), {
      method, credentials: 'include', headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
      const messages = {
        invalid_category: 'A categoria precisa ter entre 2 e 40 caracteres.', category_exists: 'Já existe uma categoria com esse nome.',
        category_not_empty: 'Mova os produtos desta categoria antes de removê-la.',
        invalid_product: 'Revise nome, categoria, preço, cargo/identificador e duração do produto.',
        luckperms_group_not_found: 'Esse cargo não existe no catálogo LuckPerms sincronizado. Atualize a lista e escolha outro cargo.',
        luckperms_unavailable: 'A lista LuckPerms ainda não está sincronizada com a Bridge.',
      }
      throw new Error(messages[data.error] || 'Não foi possível salvar as alterações.')
    }
    return data
  }

  async function saveCategory(event) {
    event.preventDefault()
    setBusy(true); setError(''); setNotice('')
    try {
      await send(categoryForm.id ? `/v1/site/admin/store/categories/${categoryForm.id}` : '/v1/site/admin/store/categories', categoryForm.id ? 'PATCH' : 'POST', { name: categoryForm.name })
      setCategoryForm({ id: null, name: '' }); setNotice('Categoria salva.'); setRevision(value => value + 1)
    } catch (requestError) { setError(requestError.message) } finally { setBusy(false) }
  }

  async function deleteCategory(category) {
    if (!window.confirm(`Remover a categoria ${category.name}?`)) return
    setError(''); setNotice('')
    try { await send(`/v1/site/admin/store/categories/${category.id}`, 'DELETE'); setNotice('Categoria removida.'); setRevision(value => value + 1) }
    catch (requestError) { setError(requestError.message) }
  }

  async function saveProduct(event) {
    event.preventDefault()
    const firstError = Object.values(productErrors)[0]
    if (firstError) {
      setShowProductErrors(true)
      setNotice('')
      setError(`Confira o formulário: ${firstError}`)
      return
    }
    setBusy(true); setError(''); setNotice('')
    try {
      const normalizedPrice = normalizeStorePrice
      const data = {
        name: productForm.name.trim(), description: productForm.description.trim(),
        categoryId: Number(productForm.categoryId), price: normalizedPrice(productForm.price),
        productType: productForm.productType, kind: isVip ? 'vip' : 'product',
        vipGroup: isVip ? vipGroup : '', durationDays: isVip ? vipDurationDays : null,
        productCode: isVip ? '' : productForm.productCode.trim(),
        deliveryQuantity: isVip ? 1 : Number(productForm.deliveryQuantity),
        permanentItemsPrice: isVip ? (normalizedPrice(productForm.permanentItemsPrice) || '0') : '0',
        active: productForm.active,
      }
      await send(editingProduct ? `/v1/site/admin/store/products/${editingProduct}` : '/v1/site/admin/store/products', editingProduct ? 'PATCH' : 'POST', data)
      const wasEditing = Boolean(editingProduct)
      resetProductForm()
      setNotice(wasEditing ? (isVip ? 'VIP atualizado.' : 'Produto atualizado.') : (isVip ? 'VIP criado e pronto para a loja.' : 'Produto criado.'))
      setRevision(value => value + 1)
    } catch (requestError) { setError(requestError.message) } finally { setBusy(false) }
  }

  function editProduct(product) {
    setEditingProduct(product.id)
    setShowProductErrors(false)
    setProductForm({
      name: product.name, description: product.description || '', categoryId: String(product.categoryId),
      price: (product.priceCents / 100).toFixed(2).replace('.', ','),
      productType: product.productType || (product.kind === 'vip' ? 'vip' : 'other'),
      vipGroup: product.vipGroup || '', durationPreset: durationPresetFor(product.durationDays),
      durationDays: product.durationDays ? String(product.durationDays) : '',
      productCode: product.productCode || '',
      deliveryQuantity: String(product.deliveryQuantity || 1),
      permanentItemsPrice: product.permanentItemsPriceCents ? (product.permanentItemsPriceCents / 100).toFixed(2).replace('.', ',') : '',
      active: Boolean(product.active),
    })
    window.requestAnimationFrame(() => productFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  async function disableProduct(product) {
    if (!window.confirm(`Desativar ${product.name}? O histórico de pedidos será preservado.`)) return
    setError(''); setNotice('')
    try { await send(`/v1/site/admin/store/products/${product.id}`, 'DELETE'); setNotice('Produto desativado.'); setRevision(value => value + 1) }
    catch (requestError) { setError(requestError.message) }
  }

  return <div className="admin-workspace store-editor">
    <div className="admin-toolbar"><div><strong>Catálogo da loja</strong><small>Gerencie categorias, ofertas e disponibilidade.</small></div><button className="refresh-button" onClick={() => setEditorMode(value => !value)}>{editorMode ? 'Sair do modo editor' : <><Pencil size={14} /> Ativar modo editor</>}</button></div>
    {error && <p className="login-error" role="alert">{error}</p>}{notice && <p className="admin-notice" role="status">{notice}</p>}
    {loading ? <LoadingRows label="Carregando catálogo" /> : <>
      {editorMode && <>
        <section className="store-admin-section"><h2>Categorias</h2>
          <form className="store-category-form" onSubmit={saveCategory}><label>{categoryForm.id ? 'Editar categoria' : 'Nova categoria'}<input required minLength={2} maxLength={40} value={categoryForm.name} onChange={event => setCategoryForm(current => ({ ...current, name: event.target.value }))} placeholder="Ex.: VIPs" /></label><button className="button button-primary" disabled={busy}>{categoryForm.id ? 'Salvar' : 'Criar'} <Save size={15} /></button>{categoryForm.id && <button className="admin-back" type="button" onClick={() => setCategoryForm({ id: null, name: '' })}>Cancelar</button>}</form>
          <div className="store-category-list">{catalog.categories.map(item => <article key={item.id}><strong>{item.name}</strong><div><button className="refresh-button" onClick={() => setCategoryForm({ id: item.id, name: item.name })} aria-label={`Editar ${item.name}`} title="Editar categoria"><Pencil size={14} /></button><button className="admin-dismiss" onClick={() => deleteCategory(item)} aria-label={`Remover ${item.name}`} title="Remover categoria"><Trash2 size={15} /></button></div></article>)}{catalog.categories.length === 0 && <p className="admin-empty">Crie uma categoria para começar.</p>}</div>
        </section>
        <section className="store-admin-section" ref={productFormRef}>
          <h2>{editingProduct ? (isVip ? 'Editar VIP' : 'Editar produto') : isVip ? 'Adicionar VIP' : 'Novo produto'}</h2>
          <p className="store-form-intro">{isVip
            ? 'Preencha a oferta, escolha o cargo LuckPerms e a duração. Antes de salvar, confira o comando exato que será executado para o comprador.'
            : 'Preencha a oferta e o identificador de entrega no servidor.'}</p>
          <form className="store-product-form" onSubmit={saveProduct} noValidate>
            <div className="store-form-step">
              <div className="store-form-step-heading"><span>1</span><div><h3>Tipo de produto</h3><p>VIP entrega um cargo LuckPerms; os demais tipos entregam pelo ID cadastrado no servidor.</p></div></div>
              <div className="store-form-grid">
                <label className="store-field">Tipo
                  <select value={productForm.productType} onChange={event => { updateProductForm({ productType: event.target.value, productCode: '' }); setShowProductErrors(false) }}>
                    <option value="vip">VIP — cargo LuckPerms</option><option value="key">KEY — chave de crate</option><option value="kit">KIT</option><option value="item">ITEM (kit de um item)</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="store-form-step">
              <div className="store-form-step-heading"><span>2</span><div><h3>{isVip ? 'Oferta do VIP' : 'Oferta do produto'}</h3><p>É assim que o jogador verá e pagará na loja.</p></div></div>
              <div className="store-form-grid">
                <label className="store-field">Nome na loja
                  <input required minLength={2} maxLength={80} value={productForm.name} aria-invalid={Boolean(fieldError('name'))} aria-describedby={fieldError('name') ? 'store-name-error' : undefined} onChange={event => updateProductForm({ name: event.target.value })} placeholder={isVip ? 'Ex.: VIP Ouro — 30 dias' : 'Ex.: Chave Lendária'} />
                  <small className="store-field-help">Nome público da oferta. Inclua a duração se ajudar o jogador a comparar.</small>
                  {fieldError('name') && <small className="store-field-error" id="store-name-error">{fieldError('name')}</small>}
                </label>
                <label className="store-field">Categoria
                  <select required disabled={!catalog.categories.length} value={productForm.categoryId} aria-invalid={Boolean(fieldError('categoryId'))} aria-describedby={fieldError('categoryId') ? 'store-category-error' : undefined} onChange={event => updateProductForm({ categoryId: event.target.value })}>
                    <option value="">Selecione a categoria</option>{catalog.categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </select>
                  <small className="store-field-help">Aba/filtro da loja onde esta oferta aparecerá.</small>
                  {fieldError('categoryId') && <small className="store-field-error" id="store-category-error">{fieldError('categoryId')}</small>}
                </label>
                <label className="store-field">Preço (R$)
                  <input required inputMode="decimal" autoComplete="off" value={productForm.price} aria-invalid={Boolean(fieldError('price'))} aria-describedby={fieldError('price') ? 'store-price-error' : undefined} onChange={event => updateProductForm({ price: event.target.value })} placeholder="Ex.: 29,90" />
                  <small className="store-field-help">{priceCents != null && priceCents >= 100 ? `O jogador pagará ${money(priceCents)} por unidade.` : 'Valor cobrado por unidade, a partir de R$ 1,00.'}</small>
                  {fieldError('price') && <small className="store-field-error" id="store-price-error">{fieldError('price')}</small>}
                </label>
                <label className="store-field store-description-label">Descrição na loja
                  <textarea maxLength={1000} rows={3} value={productForm.description} onChange={event => updateProductForm({ description: event.target.value })} placeholder={isVip ? 'Ex.: Cargo Ouro com kits, homes extras e tag exclusiva durante o período do VIP.' : 'Descreva o que o jogador recebe.'} />
                  <small className="store-field-help">Benefícios e condições da oferta. Opcional, mas recomendado.</small>
                </label>
                {isVip && <label className="store-field">Adicional p/ itens permanentes (R$)
                  <input inputMode="decimal" autoComplete="off" value={productForm.permanentItemsPrice} aria-invalid={Boolean(fieldError('permanentItemsPrice'))} aria-describedby={fieldError('permanentItemsPrice') ? 'store-permanent-items-error' : undefined} onChange={event => updateProductForm({ permanentItemsPrice: event.target.value })} placeholder="Vazio = não oferecer" />
                  <small className="store-field-help">Opcional: valor extra para o jogador preservar os itens do VIP permanentemente.</small>
                  {fieldError('permanentItemsPrice') && <small className="store-field-error" id="store-permanent-items-error">{fieldError('permanentItemsPrice')}</small>}
                </label>}
              </div>
            </div>

            {isVip ? <div className="store-form-step">
              <div className="store-form-step-heading"><span>3</span><div><h3>Entrega no servidor</h3><p>Cargo e tempo que o comprador recebe após o pagamento aprovado.</p></div></div>
              <div className="store-form-grid">
                <label className="store-field store-vip-group-field">Cargo LuckPerms
                  {luckPermsSynced ? <select required value={luckPerms.groups.find(group => group.toLowerCase() === vipGroup) || productForm.vipGroup} aria-invalid={Boolean(fieldError('vipGroup'))} aria-describedby={fieldError('vipGroup') ? 'store-vip-group-error' : undefined} onChange={event => updateProductForm({ vipGroup: event.target.value })}>
                    <option value="">Selecione o cargo do VIP</option>
                    {vipGroup && !luckPerms.groups.some(group => group.toLowerCase() === vipGroup) && <option value={productForm.vipGroup}>{productForm.vipGroup} (não está na lista sincronizada)</option>}
                    {luckPerms.groups.map(group => <option key={group} value={group}>{group}</option>)}
                  </select> : <input required maxLength={64} pattern="[A-Za-z0-9._-]{1,64}" value={productForm.vipGroup} aria-invalid={Boolean(fieldError('vipGroup'))} aria-describedby={fieldError('vipGroup') ? 'store-vip-group-error' : undefined} onChange={event => updateProductForm({ vipGroup: event.target.value })} placeholder="Ex.: vip_ouro" />}
                  <small className={`store-field-help luckperms-status ${luckPermsSynced ? 'synced' : 'unavailable'}`}>
                    {luckPerms.status === 'loading'
                      ? 'Buscando cargos sincronizados do LuckPerms… você já pode digitar o cargo manualmente.'
                      : luckPermsSynced
                        ? `Lista sincronizada do servidor${luckPerms.syncedAt ? ` · ${formatSiteDateTime(luckPerms.syncedAt)}` : ''}. Escolha o cargo exato.`
                        : 'Lista LuckPerms indisponível ou vazia: digite o nome exato do cargo manualmente.'}
                  </small>
                  {fieldError('vipGroup') && <small className="store-field-error" id="store-vip-group-error">{fieldError('vipGroup')}</small>}
                </label>
                <div className="store-field store-vip-refresh-field"><span>Atualizar cargos</span>
                  <button type="button" className="refresh-button" disabled={luckPerms.status === 'loading'} onClick={() => setLuckPermsRevision(value => value + 1)}><RefreshCw size={14} /> {luckPerms.status === 'loading' ? 'Sincronizando…' : 'Buscar do servidor'}</button>
                  <small className="store-field-help">Use se um cargo novo foi criado no LuckPerms e ainda não aparece.</small>
                </div>
                <fieldset className="store-field store-duration-field">
                  <legend>Duração do VIP</legend>
                  <div className="vip-duration-presets" role="radiogroup" aria-label="Duração do VIP">
                    {VIP_DURATION_PRESETS.map(days => <label key={days} className={productForm.durationPreset === String(days) ? 'selected' : ''}>
                      <input type="radio" name="vip-duration" value={days} checked={productForm.durationPreset === String(days)} onChange={() => updateProductForm({ durationPreset: String(days), durationDays: String(days) })} />{days} dias
                    </label>)}
                    <label className={productForm.durationPreset === 'permanent' ? 'selected' : ''}>
                      <input type="radio" name="vip-duration" value="permanent" checked={productForm.durationPreset === 'permanent'} onChange={() => updateProductForm({ durationPreset: 'permanent', durationDays: '' })} />Permanente
                    </label>
                    <label className={productForm.durationPreset === 'custom' ? 'selected' : ''}>
                      <input type="radio" name="vip-duration" value="custom" checked={productForm.durationPreset === 'custom'} onChange={() => updateProductForm({ durationPreset: 'custom', durationDays: VIP_DURATION_PRESETS.includes(Number(productForm.durationDays)) ? '' : productForm.durationDays })} />Personalizado
                    </label>
                  </div>
                  {productForm.durationPreset === 'custom' && <label className="store-custom-duration">Duração personalizada (dias)
                    <input required type="number" min="1" max="3650" step="1" value={productForm.durationDays} aria-invalid={Boolean(fieldError('durationDays'))} aria-describedby={fieldError('durationDays') ? 'store-duration-error' : undefined} onChange={event => updateProductForm({ durationDays: event.target.value })} placeholder="Ex.: 45" />
                  </label>}
                  <small className="store-field-help">Tempo do cargo a partir da entrega: <strong>{vipDurationLabel}</strong>.</small>
                  {fieldError('durationDays') && <small className="store-field-error" id="store-duration-error">{fieldError('durationDays')}</small>}
                </fieldset>
                <div className="vip-command-preview" aria-live="polite">
                  <span>Comando de entrega (prévia exata)</span>
                  <code>{vipCommand}</code>
                  <small><strong>Tempo:</strong> {vipDurationLabel}. <strong>&lt;comprador&gt;</strong> é substituído pelo nick de quem pagou.</small>
                </div>
              </div>
            </div> : <div className="store-form-step">
              <div className="store-form-step-heading"><span>3</span><div><h3>Entrega no servidor</h3><p>Identificador e quantidade entregues após o pagamento aprovado.</p></div></div>
              <div className="store-form-grid">
                <label className="store-field">{productForm.productType === 'key' ? 'ID da crate NexoriaVIP' : 'ID do kit NexoriaVIP'}
                  <input required maxLength={productForm.productType === 'key' ? 32 : 24} pattern={productForm.productType === 'key' ? '[A-Za-z0-9_-]{2,32}' : '[A-Za-z0-9_]{2,24}'} value={productForm.productCode} aria-invalid={Boolean(fieldError('productCode'))} aria-describedby={fieldError('productCode') ? 'store-product-code-error' : undefined} onChange={event => updateProductForm({ productCode: event.target.value })} placeholder={productForm.productType === 'key' ? 'Ex.: crate_lendaria' : 'Ex.: kit_ouro'} />
                  <small className="store-field-help">ID exato cadastrado no servidor; confira antes de salvar.</small>
                  {fieldError('productCode') && <small className="store-field-error" id="store-product-code-error">{fieldError('productCode')}</small>}
                </label>
                <label className="store-field">{productForm.productType === 'key' ? 'Keys por unidade' : productForm.productType === 'item' ? 'Itens (kits de um item) por unidade' : 'Kits por unidade'}
                  <input required type="number" min="1" max="64" step="1" value={productForm.deliveryQuantity} aria-invalid={Boolean(fieldError('deliveryQuantity'))} aria-describedby={fieldError('deliveryQuantity') ? 'store-delivery-quantity-error' : undefined} onChange={event => updateProductForm({ deliveryQuantity: event.target.value })} />
                  <small className="store-field-help">Quantidade entregue para cada unidade comprada (1 a 64).</small>
                  {fieldError('deliveryQuantity') && <small className="store-field-error" id="store-delivery-quantity-error">{fieldError('deliveryQuantity')}</small>}
                </label>
              </div>
            </div>}

            <label className="store-active-label"><input type="checkbox" checked={productForm.active} onChange={event => updateProductForm({ active: event.target.checked })} /> Produto disponível na loja</label>
            <div className="store-product-form-actions">
              <button className="button button-primary" disabled={busy || !catalog.categories.length}>{busy ? 'Salvando…' : editingProduct ? (isVip ? 'Salvar VIP' : 'Salvar produto') : isVip ? 'Criar VIP' : 'Criar produto'} <Save size={15} /></button>
              {editingProduct && <button type="button" className="admin-back" onClick={resetProductForm}>Cancelar edição</button>}
              {showProductErrors && Object.keys(productErrors).length > 0 && <small className="store-field-error">Corrija os campos destacados para continuar.</small>}
            </div>
          </form>
        </section>
      </>}
      <section className="store-admin-section"><h2>Produtos cadastrados</h2><div className="store-admin-products">{catalog.products.map(item => <article className={!item.active ? 'disabled' : ''} key={item.id}><div><strong>{item.name}</strong><small>{item.category} · {String(item.productType || item.kind).toUpperCase()} · {item.productCode || item.vipGroup || ''}{(item.productType === 'vip' || item.kind === 'vip') ? ` · ${item.durationDays ? `${item.durationDays} dias` : 'permanente'}` : ''} · {(item.priceCents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}{item.permanentItemsPriceCents > 0 ? ` · + ${(item.permanentItemsPriceCents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} permanência` : ''}</small></div><span>{item.active ? 'Ativo' : 'Desativado'}</span>{editorMode && <div><button className="refresh-button" onClick={() => editProduct(item)} aria-label={`Editar ${item.name}`} title="Editar produto"><Pencil size={14} /></button>{item.active && <button className="admin-dismiss" onClick={() => disableProduct(item)} aria-label={`Desativar ${item.name}`} title="Desativar produto"><Trash2 size={15} /></button>}</div>}</article>)}{catalog.products.length === 0 && <p className="admin-empty">Nenhum produto cadastrado.</p>}</div></section>
    </>}
  </div>
}

function adminError(code) {
  return ({
    admin_not_configured: 'O nick administrador ainda não foi configurado na API.',
    invalid_credentials: 'Nick ou senha inválidos.',
    invalid_or_expired_token: 'Código inválido ou expirado. Gere outro código.',
    email_required: 'Cadastre e confirme um e-mail em Minha Conta antes de entrar no painel.',
    email_unavailable: 'Não foi possível enviar o código agora. Tente novamente mais tarde.',
    invalid_email_policy: 'Informe um prazo entre 1 e 720 horas.',
    email_registration_required: 'Confirme seu e-mail em Minha Conta para continuar.',
    admin_already_registered: 'O acesso administrativo já foi configurado.',
    admin_not_registered: 'Configure o acesso administrativo primeiro.',
    invalid_admin_password: 'A senha precisa ter 12 caracteres e ser diferente da senha do servidor.',
    invalid_role: 'Nome ou grupo LuckPerms inválido.',
    role_exists: 'Esse nome ou grupo LuckPerms já está mapeado.',
    account_not_found: 'Conta não encontrada.',
    invalid_reason: 'Informe um motivo com até 200 caracteres.',
    invalid_duration: 'Duração inválida.',
    luckperms_unavailable: 'A lista LuckPerms ainda não está sincronizada com a Bridge.',
    luckperms_group_not_found: 'Esse grupo não existe no catálogo LuckPerms atual.',
    role_not_found: 'Cargo não encontrado.',
    invalid_staff: 'Nick ou papel de equipe inválido.',
    staff_exists: 'Esse jogador já faz parte da equipe.',
    staff_not_found: 'Membro da equipe não encontrado.',
    cannot_change_owner: 'O acesso do proprietário não pode ser alterado.',
    forbidden: 'Seu papel não permite essa ação.',
  })[code] || 'Não foi possível completar a solicitação.'
}

function staffRoleLabel(role) {
  return ({ owner: 'Proprietário', admin: 'Administrador', moderator: 'Moderador', helper: 'Ajudante' })[role] || 'Equipe'
}

function staffActions(role) {
  if (role === 'owner' || role === 'admin') return ['kick', 'ban', 'unban', 'mute', 'unmute', 'warn', 'reset_password', 'set_role']
  if (role === 'moderator') return ['kick', 'ban', 'unban', 'mute', 'unmute', 'warn']
  return ['mute', 'unmute', 'warn']
}

function actionLabel(action) {
  return ({ kick: 'Expulsar', ban: 'Banir', unban: 'Desbanir', mute: 'Silenciar', unmute: 'Remover mute', warn: 'Avisar', reset_password: 'Redefinir senha', set_role: 'Definir cargo' })[action] || action
}

export default App
