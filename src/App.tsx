import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { en, ar } from './i18n'
import { ArrowRight, ArrowUp, Check, CheckCircle, Folder, Globe, List, Lock, X } from '@phosphor-icons/react'

type Dict = typeof en
type Lang = 'en' | 'ar'
type Legal = 'privacy' | 'terms' | 'cookies' | null

const SLUG = '018-cloud-storage'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add('is-visible')
            io.disconnect()
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  )
}

function Logo({ tone = 'ink' }: { tone?: 'ink' | 'cream' }) {
  return (
    <span className="flex items-center gap-2">
      <span className="relative grid h-6 w-6 place-items-center" aria-hidden="true">
        <span className={`absolute inset-0 rounded-[7px] ${tone === 'cream' ? 'bg-mint' : 'bg-plum'}`} />
        <span className={`relative h-2 w-2 rounded-full ${tone === 'cream' ? 'bg-plum' : 'bg-mint'}`} />
      </span>
      <span className={`font-display text-[18px] font-semibold tracking-[-0.02em] ${tone === 'cream' ? 'text-cream' : 'text-ink'}`}>
        Cloudnest
      </span>
    </span>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return (localStorage.getItem(`lang-${SLUG}`) as Lang) || 'en'
    } catch {
      return 'en'
    }
  })
  const t: Dict = (lang === 'ar' ? ar : en) as unknown as Dict
  const rtl = lang === 'ar'

  const [menuOpen, setMenuOpen] = useState(false)
  const [gb, setGb] = useState(1000)
  const [yearly, setYearly] = useState(false)
  const [faqOpen, setFaqOpen] = useState<number | null>(0)
  const [legal, setLegal] = useState<Legal>(null)
  const [cookie, setCookie] = useState<string | null>(() => {
    try {
      return localStorage.getItem(`cookie-${SLUG}`)
    } catch {
      return null
    }
  })

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = rtl ? 'rtl' : 'ltr'
    document.title = t.meta.title
    try {
      localStorage.setItem(`lang-${SLUG}`, lang)
    } catch {
      /* storage unavailable */
    }
  }, [lang, rtl, t.meta.title])

  const navLinks = [
    { href: '#product', label: t.nav.product },
    { href: '#how', label: t.nav.how },
    { href: '#storage', label: t.nav.storage },
    { href: '#pricing', label: t.nav.pricing },
    { href: '#faq', label: t.nav.faq },
  ]

  const files = t.files.items as unknown as { name: string; meta: string; kind: string }[]
  const trust = t.trust.items as unknown as string[]
  const benefits = t.benefits.items as unknown as { title: string; text: string }[]
  const howItems = t.how.items as unknown as { title: string; text: string }[]
  const tiers = t.pricing.tiers as unknown as {
    name: string
    desc: string
    priceM: string
    priceY: string
    period: string
    features: string[]
    cta: string
  }[]
  const faqs = t.faq.items as unknown as { q: string; a: string }[]

  const planName = gb <= 10 ? tiers[0].name : gb <= 2000 ? tiers[1].name : tiers[2].name
  const monthly = gb <= 10 ? 0 : gb <= 2000 ? Math.max(3, Math.ceil((gb / 2000) * 12)) : Math.max(34, Math.ceil((gb / 10000) * 34))
  const yearlyTotal = monthly * 10

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next: { name?: string; email?: string } = {}
    if (!name.trim()) next.name = t.form.errorName
    if (!EMAIL_RE.test(email.trim())) next.email = t.form.errorEmail
    setErrors(next)
    if (Object.keys(next).length === 0) setSubmitted(true)
  }

  const setCookieChoice = (v: string) => {
    try {
      localStorage.setItem(`cookie-${SLUG}`, v)
    } catch {
      /* storage unavailable */
    }
    setCookie(v)
  }

  return (
    <div className="min-h-screen bg-cream text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-mint focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-plum"
      >
        {t.nav.skip}
      </a>

      {/* ---------- Header ---------- */}
      <header className="sticky top-0 z-40 bg-plum text-cream">
        <div className="mx-auto flex h-16 max-w-[1180px] items-center justify-between gap-6 px-5">
          <a href="#top" aria-label="Cloudnest">
            <Logo tone="cream" />
          </a>
          <nav aria-label="Main" className="hidden items-center gap-6 md:flex">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} className="text-[13px] font-medium text-cream/65 transition-colors hover:text-cream">
                {l.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              aria-label={t.nav.language}
              className="flex items-center gap-1.5 rounded-lg border border-white/20 px-2.5 py-1.5 text-[12px] font-medium text-cream/70 transition-colors hover:border-white/50 hover:text-cream"
            >
              <Globe size={13} aria-hidden="true" />
              {lang === 'en' ? 'العربية' : 'English'}
            </button>
            <span className="hidden sm:block">
              <a href="#trial" className="btn btn-mint !px-3.5 !py-2 text-[13px]">
                {t.nav.cta}
              </a>
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? t.nav.close : t.nav.menu}
              className="grid h-8 w-8 place-items-center rounded-lg border border-white/20 text-cream md:hidden"
            >
              {menuOpen ? <X size={16} aria-hidden="true" /> : <List size={16} aria-hidden="true" />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav aria-label="Mobile" className="border-t border-white/10 px-5 py-3 md:hidden">
            <div className="flex flex-col">
              {navLinks.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-white/10 py-3 text-[14px] text-cream/70"
                >
                  {l.label}
                </a>
              ))}
              <a href="#trial" onClick={() => setMenuOpen(false)} className="btn btn-mint mt-3">
                {t.nav.cta}
              </a>
            </div>
          </nav>
        )}
      </header>

      <main id="main">
        {/* ---------- Hero ---------- */}
        <section id="top" className="bg-plum px-5 pt-14 pb-16 text-cream sm:pt-20">
          <div className="mx-auto grid max-w-[1180px] items-center gap-12 lg:grid-cols-[1fr_0.95fr]">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1 text-[11.5px] font-medium text-cream/70">
                <Lock size={12} aria-hidden="true" />
                {t.hero.badge}
              </span>
              <h1 className="display mt-5 max-w-[15ch] text-cream">{t.hero.title}</h1>
              <p className="mt-5 max-w-[46ch] text-[15px] leading-[1.7] text-cream/65">{t.hero.subtitle}</p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a href="#trial" className="btn btn-mint">
                  {t.hero.cta}
                  <ArrowRight size={15} weight="bold" aria-hidden="true" />
                </a>
                <a href="#how" className="btn btn-ghost-light">
                  {t.hero.secondary}
                </a>
              </div>
              <p className="mt-5 text-[11.5px] font-medium uppercase tracking-[0.14em] text-cream/40 rtl:tracking-normal">
                {t.hero.proof}
              </p>
            </Reveal>

            {/* file panel */}
            <Reveal>
              <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-4 backdrop-blur">
                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                  <p className="text-[11px] font-semibold text-cream/70">{t.files.label}</p>
                  <span className="rounded-md bg-mint px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.1em] text-plum rtl:tracking-normal">
                    {t.misc.demo}
                  </span>
                </div>
                <ul className="mt-1">
                  {files.map((f) => (
                    <li key={f.name} className="file-row flex items-center gap-3 py-2.5">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-white/10">
                        {f.kind === 'folder' ? (
                          <Folder size={15} className="text-mint" aria-hidden="true" />
                        ) : (
                          <span className="text-[9px] font-bold uppercase text-cream/60">{f.name.split('.').pop()}</span>
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12.5px] font-medium text-cream">{f.name}</p>
                        <p className="truncate text-[10.5px] text-cream/45">{f.meta}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 rounded-lg bg-white/[0.06] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-medium text-cream/80">{t.files.uploadLabel}</p>
                    <p className="text-[10px] text-cream/50">{t.files.uploadMeta}</p>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                    <div className="h-full w-[68%] rounded-full bg-mint" />
                  </div>
                  <p className="mt-2 flex items-center gap-1.5 text-[10px] text-cream/50">
                    <Lock size={10} aria-hidden="true" />
                    {t.files.shareLabel}
                  </p>
                </div>
              </div>
              <p className="mt-2 text-[11px] text-cream/40">{t.files.caption}</p>
            </Reveal>
          </div>
        </section>

        {/* ---------- Trust strip ---------- */}
        <section className="border-b border-line bg-sand/50 px-5 py-5">
          <div className="mx-auto flex max-w-[1180px] flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
            <p className="label shrink-0">{t.trust.label}</p>
            <ul className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
              {trust.map((item) => (
                <li key={item} className="flex items-center gap-1.5 text-[12.5px] font-medium text-ink/70">
                  <Check size={11} weight="bold" className="text-mint-deep" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- Benefits ---------- */}
        <section id="product" className="scroll-mt-20 px-5 py-16 sm:py-20">
          <div className="mx-auto max-w-[1180px]">
            <Reveal className="max-w-[52ch]">
              <p className="label">{t.benefits.eyebrow}</p>
              <h2 className="h-section mt-3">{t.benefits.title}</h2>
              <p className="lead mt-3">{t.benefits.subtitle}</p>
            </Reveal>
            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {benefits.map((b) => (
                <Reveal key={b.title}>
                  <article className="card flex h-full flex-col p-6">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-plum text-mint">
                      <Lock size={16} aria-hidden="true" />
                    </span>
                    <h3 className="h-card mt-4">{b.title}</h3>
                    <p className="body-text mt-2">{b.text}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- How ---------- */}
        <section id="how" className="scroll-mt-20 border-y border-line bg-white px-5 py-16 sm:py-20">
          <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
            <Reveal>
              <div className="overflow-hidden rounded-2xl border border-line">
                <img src="/photos/how.jpg" alt={t.how.photoAlt} className="h-[280px] w-full object-cover" loading="lazy" />
              </div>
            </Reveal>
            <Reveal>
              <p className="label">{t.how.eyebrow}</p>
              <h2 className="h-section mt-3">{t.how.title}</h2>
              <p className="lead mt-3">{t.how.subtitle}</p>
              <ol className="mt-6 border-t border-line">
                {howItems.map((s, i) => (
                  <li key={s.title} className="flex gap-4 border-b border-line py-4">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sand text-[11px] font-semibold text-plum">
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="h-card">{s.title}</h3>
                      <p className="body-text mt-1">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </section>

        {/* ---------- Storage calculator ---------- */}
        <section id="storage" className="scroll-mt-20 px-5 py-16 sm:py-20">
          <div className="mx-auto max-w-[1180px]">
            <Reveal className="max-w-[50ch]">
              <p className="label">{t.calc.eyebrow}</p>
              <h2 className="h-section mt-3">{t.calc.title}</h2>
              <p className="lead mt-3">{t.calc.subtitle}</p>
            </Reveal>
            <Reveal className="mt-8">
              <div className="card grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
                <div>
                  <label htmlFor="storage" className="label !text-[0.62rem]">
                    {t.calc.unit}
                  </label>
                  <p className="mt-2 font-display text-[2.4rem] font-medium leading-none tracking-[-0.03em]">
                    {gb.toLocaleString('en-US')}
                    <span className="ms-2 text-[14px] font-normal text-mute">{t.calc.unit}</span>
                  </p>
                  <input
                    id="storage"
                    type="range"
                    min={100}
                    max={20000}
                    step={100}
                    value={gb}
                    onChange={(e) => setGb(Number(e.target.value))}
                    aria-valuetext={`${gb} GB`}
                    className="mt-5 w-full"
                    style={{
                      background: `linear-gradient(to right, #2b1230 ${((gb - 100) / 19900) * 100}%, #e9e0d3 ${((gb - 100) / 19900) * 100}%)`,
                    }}
                  />
                  <div className="mt-2 flex justify-between text-[10.5px] text-mute">
                    <span>100</span>
                    <span>2,000</span>
                    <span>10,000</span>
                    <span>20,000</span>
                  </div>
                </div>
                <div className="rounded-xl bg-plum p-5 text-cream">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-mint rtl:tracking-normal">
                    {planName}
                  </p>
                  <p className="mt-2 font-display text-[2rem] font-medium leading-none tracking-[-0.03em]">
                    ${yearly ? Math.round(yearlyTotal / 12) : monthly}
                    <span className="ms-2 text-[12px] font-normal text-cream/60">{t.calc.perMonth}</span>
                  </p>
                  <p className="mt-2 text-[11.5px] text-cream/60">
                    {yearly ? `$${yearlyTotal} ${t.calc.perYear}` : t.calc.recommend.replace('{plan}', planName)}
                  </p>
                  <a href="#trial" className="btn btn-mint mt-4 w-full">
                    {t.nav.cta}
                  </a>
                </div>
              </div>
              <p className="mt-3 text-[11px] text-mute">{t.calc.note}</p>
            </Reveal>
          </div>
        </section>

        {/* ---------- Quote ---------- */}
        <section className="border-y border-line bg-sand/40 px-5 py-16 sm:py-20">
          <div className="mx-auto max-w-[1180px]">
            <Reveal>
              <div className="grid gap-8 lg:grid-cols-[1fr_0.35fr] lg:items-center">
                <div>
                  <p className="label">{t.social.eyebrow}</p>
                  <h2 className="h-section mt-3 max-w-[22ch]">{t.social.title}</h2>
                  <blockquote className="mt-5 max-w-[58ch] text-[15.5px] leading-[1.7] text-ink/80">
                    “{t.social.quote}”
                  </blockquote>
                </div>
                <div className="flex items-center gap-3 lg:flex-col lg:items-start">
                  <img
                    src={`/photos/${t.social.avatar}`}
                    alt={t.social.avatarAlt}
                    className="h-12 w-12 rounded-full object-cover"
                    loading="lazy"
                  />
                  <div>
                    <p className="text-[13px] font-semibold">{t.social.name}</p>
                    <p className="text-[11.5px] text-mute">{t.social.role}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------- Pricing ---------- */}
        <section id="pricing" className="scroll-mt-20 px-5 py-16 sm:py-20">
          <div className="mx-auto max-w-[1180px]">
            <Reveal className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-[46ch]">
                <p className="label">{t.pricing.eyebrow}</p>
                <h2 className="h-section mt-3">{t.pricing.title}</h2>
                <p className="lead mt-3">{t.pricing.subtitle}</p>
              </div>
              <div className="inline-flex items-center rounded-xl border border-line bg-white p-0.5" role="group" aria-label="Billing">
                <button
                  type="button"
                  onClick={() => setYearly(false)}
                  aria-pressed={!yearly}
                  className={`rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors ${!yearly ? 'bg-plum text-cream' : 'text-mute'}`}
                >
                  {t.pricing.monthly}
                </button>
                <button
                  type="button"
                  onClick={() => setYearly(true)}
                  aria-pressed={yearly}
                  className={`rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors ${yearly ? 'bg-plum text-cream' : 'text-mute'}`}
                >
                  {t.pricing.yearly} · {t.pricing.save}
                </button>
              </div>
            </Reveal>

            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {tiers.map((tier, i) => {
                const featured = i === 1
                return (
                  <Reveal key={tier.name}>
                    <article
                      className={`flex h-full flex-col rounded-2xl border p-6 ${
                        featured ? 'border-plum bg-plum text-cream' : 'border-line bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-[16px] font-medium tracking-[-0.01em]">{tier.name}</h3>
                        {featured && (
                          <span className="rounded-full bg-mint px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-plum rtl:tracking-normal">
                            {t.pricing.popular}
                          </span>
                        )}
                      </div>
                      <p className={`mt-1.5 text-[12.5px] ${featured ? 'text-cream/60' : 'text-mute'}`}>{tier.desc}</p>
                      <p className="mt-5 flex items-baseline gap-1.5">
                        <span className="font-display text-[2rem] font-medium leading-none tracking-[-0.03em]">
                          {yearly ? tier.priceY : tier.priceM}
                        </span>
                        <span className={`text-[11.5px] ${featured ? 'text-cream/60' : 'text-mute'}`}>{tier.period}</span>
                      </p>
                      <ul className={`mt-5 flex-1 space-y-2 border-t pt-4 ${featured ? 'border-white/15' : 'border-line'}`}>
                        {tier.features.map((f) => (
                          <li key={f} className="flex items-start gap-2">
                            <Check
                              size={12}
                              weight="bold"
                              className={`mt-1 shrink-0 ${featured ? 'text-mint' : 'text-mint-deep'}`}
                              aria-hidden="true"
                            />
                            <span className={`text-[12.8px] leading-snug ${featured ? 'text-cream/75' : 'text-mute'}`}>{f}</span>
                          </li>
                        ))}
                      </ul>
                      <a href="#trial" className={`btn mt-6 w-full ${featured ? 'btn-mint' : 'btn-outline'}`}>
                        {tier.cta}
                      </a>
                    </article>
                  </Reveal>
                )
              })}
            </div>
            <p className="mt-4 text-[11.5px] text-mute">{t.pricing.note}</p>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" className="scroll-mt-20 border-t border-line px-5 py-16 sm:py-20">
          <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[0.62fr_1.38fr]">
            <Reveal>
              <div className="lg:sticky lg:top-24">
                <p className="label">{t.faq.eyebrow}</p>
                <h2 className="h-section mt-3 max-w-[16ch]">{t.faq.title}</h2>
              </div>
            </Reveal>
            <Reveal>
              <div className="border-t border-line">
                {faqs.map((item, i) => {
                  const open = faqOpen === i
                  return (
                    <div key={item.q} className="border-b border-line">
                      <button
                        type="button"
                        onClick={() => setFaqOpen(open ? null : i)}
                        aria-expanded={open}
                        aria-controls={`faq-${i}`}
                        className="flex w-full items-start justify-between gap-6 py-4 text-start"
                      >
                        <span className="text-[14px] font-medium">{item.q}</span>
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full transition-colors ${
                            open ? 'bg-plum' : 'border border-line text-[14px] leading-none text-mute'
                          }`}
                        >
                          {open ? <span className="block h-[1.5px] w-2.5 rounded-full bg-mint" /> : '+'}
                        </span>
                      </button>
                      {open && (
                        <p id={`faq-${i}`} className="body-text pb-5 pe-10">
                          {item.a}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------- Final ---------- */}
        <section id="trial" className="scroll-mt-20 px-5 pb-16">
          <div className="mx-auto max-w-[1180px]">
            <Reveal>
              <div className="relative overflow-hidden rounded-2xl bg-plum px-6 py-10 text-cream sm:px-10 sm:py-12">
                <img
                  src="/photos/cta.jpg"
                  alt={t.final.photoAlt}
                  className="absolute inset-0 h-full w-full object-cover opacity-20"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-plum via-plum/90 to-plum/55" aria-hidden="true" />
                <div className="relative grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-center">
                  <div>
                    <h2 className="h-section max-w-[20ch] text-cream">{t.final.title}</h2>
                    <p className="mt-3 max-w-[42ch] text-[14.5px] leading-relaxed text-cream/65">{t.final.text}</p>
                    <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-mint rtl:tracking-normal">
                      {t.final.note}
                    </p>
                  </div>
                  <div className="rounded-xl bg-cream p-5 text-ink">
                    {submitted ? (
                      <p role="status" className="flex items-center gap-2 text-[14px] font-medium">
                        <CheckCircle size={18} weight="fill" className="text-mint-deep" aria-hidden="true" /> {t.form.success}
                      </p>
                    ) : (
                      <form onSubmit={submit} noValidate>
                        <label htmlFor="f-name" className="label !text-[0.6rem]">
                          {t.form.name}
                        </label>
                        <input
                          id="f-name"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value)
                            setErrors((p) => ({ ...p, name: undefined }))
                          }}
                          placeholder={t.form.namePlaceholder}
                          aria-invalid={!!errors.name}
                          className="mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2 text-[13.5px] outline-none focus:border-plum"
                        />
                        {errors.name && <p className="mt-1 text-[11.5px] text-[#a33a2a]">{errors.name}</p>}
                        <label htmlFor="f-email" className="label mt-3 block !text-[0.6rem]">
                          {t.form.email}
                        </label>
                        <input
                          id="f-email"
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value)
                            setErrors((p) => ({ ...p, email: undefined }))
                          }}
                          placeholder={t.form.emailPlaceholder}
                          aria-invalid={!!errors.email}
                          className="mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2 text-[13.5px] outline-none focus:border-plum"
                        />
                        {errors.email && <p className="mt-1 text-[11.5px] text-[#a33a2a]">{errors.email}</p>}
                        <button type="submit" className="btn btn-plum mt-4 w-full">
                          {t.form.submit}
                          <ArrowRight size={14} weight="bold" aria-hidden="true" />
                        </button>
                        <p className="mt-2 text-[11px] text-mute">{t.form.privacyNote}</p>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-line px-5 py-10">
        <div className="mx-auto max-w-[1180px]">
          <div className="flex flex-col gap-8 sm:flex-row sm:justify-between">
            <div className="max-w-[30ch]">
              <Logo />
              <p className="body-text mt-3">{t.footer.tagline}</p>
            </div>
            <div className="flex gap-12">
              <div>
                <p className="label !text-[0.6rem]">{t.footer.product}</p>
                <ul className="mt-2.5 space-y-1.5">
                  {navLinks.slice(0, 3).map((l) => (
                    <li key={l.href}>
                      <a href={l.href} className="text-[13px] text-mute transition-colors hover:text-ink">
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="label !text-[0.6rem]">{t.footer.company}</p>
                <ul className="mt-2.5 space-y-1.5">
                  {(['privacy', 'terms', 'cookies'] as const).map((k) => (
                    <li key={k}>
                      <button
                        type="button"
                        onClick={() => setLegal(k)}
                        className="text-[13px] text-mute transition-colors hover:text-ink"
                      >
                        {t.footer[k]}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <p className="text-[11.5px] text-mute">{t.footer.rights}</p>
            <a href="#top" className="flex items-center gap-1.5 text-[12px] text-mute transition-colors hover:text-ink">
              <ArrowUp size={13} aria-hidden="true" /> {t.misc.backTop}
            </a>
          </div>
        </div>
      </footer>

      {/* ---------- Cookie ---------- */}
      {cookie === null && (
        <div
          role="dialog"
          aria-label="Cookie consent"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-[520px] flex-col gap-3 rounded-xl border border-line bg-white p-4 shadow-xl sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-[12.5px] leading-relaxed text-mute">{t.cookie.text}</p>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={() => setCookieChoice('accepted')} className="btn btn-plum !px-3 !py-1.5 text-[12px]">
              {t.cookie.accept}
            </button>
            <button type="button" onClick={() => setCookieChoice('declined')} className="btn btn-outline !px-3 !py-1.5 text-[12px]">
              {t.cookie.decline}
            </button>
          </div>
        </div>
      )}

      {/* ---------- Legal ---------- */}
      {legal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={legal}
          className="fixed inset-0 z-50 flex items-center justify-center bg-plum/70 p-4"
          onClick={() => setLegal(null)}
        >
          <div className="w-full max-w-[460px] rounded-xl border border-line bg-cream p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <h2 className="h-card">{t.footer[legal]}</h2>
              <button type="button" onClick={() => setLegal(null)} aria-label={t.nav.close} className="text-mute hover:text-ink">
                <X size={16} weight="bold" aria-hidden="true" />
              </button>
            </div>
            <p className="body-text mt-3">
              {legal === 'privacy' ? t.footer.privacyText : legal === 'terms' ? t.footer.termsText : t.footer.cookiesText}
            </p>
            <button type="button" onClick={() => setLegal(null)} className="btn btn-outline mt-5 w-full">
              {t.nav.close}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
