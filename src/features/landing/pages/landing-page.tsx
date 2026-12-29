import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import {
  ArrowRight,
  Check,
  Menu,
  Search,
  Send,
  ShieldCheck,
  Store,
  X,
  Package,
  Truck,
} from 'lucide-react'
import type { Language } from '@/shared/types/common.types'
import { TelegramOrderScene } from '../components/telegram-mascot'
import { BrandMark } from '../components/brand-mark'

import { landingCopy, type LandingCopy } from '../data/landing-copy'
import '../landing.css'

function WorkflowPreview({ step, text }: { step: number; text: LandingCopy }) {
  return (
    <div className="flow-preview" aria-label={text.mockLabel}>
      <div className="preview-bar">
        <Send size={15} aria-hidden="true" />
        <strong>{step === 2 ? 'Ordexa Dashboard' : 'Ordexa Telegram Bot'}</strong>
        <span className="preview-dot" />
      </div>
      {step === 0 && (
        <div className="preview-content">
          <div className="chat-message" lang="my">
            အော်ဒါ အတည်ပြုပါတယ်။
            <br />
            မေသူ · 09 000 000 000
            <br />
            အမှတ် ၁၂၊ လမ်း ၃၀၊ ရန်ကုန်
            <br />
            <span lang="en">Classic tee × 2 · COD</span>
          </div>
          <div className="parsed-message">
            <strong>
              <Check size={15} aria-hidden="true" />
              {text.parsed}
            </strong>
            <dl>
              <div>
                <dt>{text.name}</dt>
                <dd lang="my">မေသူ</dd>
              </div>
              <div>
                <dt>{text.phone}</dt>
                <dd>09 000 000 000</dd>
              </div>
              <div>
                <dt>{text.address}</dt>
                <dd lang="my">လမ်း ၃၀၊ ရန်ကုန်</dd>
              </div>
            </dl>
          </div>
          <p className="preview-note">
            <ShieldCheck size={15} aria-hidden="true" />
            {text.duplicate}
          </p>
        </div>
      )}
      {step === 1 && (
        <div className="preview-content">
          <span className="preview-label">{text.search}</span>
          <div className="mock-search">
            <Search size={15} aria-hidden="true" />
            <strong>cl</strong>
            <span className="search-caret" />
          </div>
          <div className="mock-options">
            <span className="selected">
              Classic tee <Check size={14} aria-hidden="true" />
            </span>
            <span>Cloud shirt</span>
          </div>
          <div className="custom-option">+ {text.custom}</div>
          <span className="preview-label">{text.quantity}</span>
          <div className="quantity-options">
            {[1, 2, 3, 5].map((n) => (
              <span className={n === 2 ? 'selected' : ''} key={n}>
                {n}
              </span>
            ))}
          </div>
          <div className="mock-save">
            {text.save}
            <ArrowRight size={15} aria-hidden="true" />
          </div>
        </div>
      )}
      {step === 2 && (
        <div className="preview-content">
          <div className="order-list-title">
            <strong>{text.active}</strong>
            <span>04</span>
          </div>
          {['CONFIRMED', 'PACKING', 'OUT_FOR_DELIVERY', 'DELIVERED'].map((status, i) => (
            <div className="mock-order" key={status}>
              <span className="order-tick">
                <Check size={12} aria-hidden="true" />
              </span>
              <div>
                <strong>OD–{1042 - i}</strong>
                <small>{i === 3 ? text.paid : text.payment}</small>
              </div>
              <span className="order-status" data-status={status}>
                {status}
              </span>
            </div>
          ))}
          <p className="preview-note">
            <Check size={15} aria-hidden="true" />
            {text.stockUpdate}
          </p>
        </div>
      )}
    </div>
  )
}

export function LandingPage({
  lang,
  onToggleLanguage,
}: {
  lang: Language
  onToggleLanguage: () => void
}) {
  const text = landingCopy[lang]
  const [step, setStep] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    document.title = text.pageTitle
  }, [text.pageTitle])
  return (
    <div id="top" className="seller-landing" lang={lang}>
      <header className="landing-header">
        <div className="landing-nav">
          <BrandMark />
          <button
            className="menu-toggle"
            type="button"
            aria-label={text.navLabel}
            aria-expanded={menuOpen}
            aria-controls="shop-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
          <nav
            id="shop-navigation"
            className={menuOpen ? 'is-open' : ''}
            aria-label={text.navLabel}
            onClick={() => setMenuOpen(false)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                setMenuOpen(false)
                document.querySelector<HTMLButtonElement>('.menu-toggle')?.focus()
              }
            }}
          >
            <a href="#features">{text.features}</a>
            <a href="#questions">{text.questions}</a>
            <button
              type="button"
              className="nav-lang"
              onClick={onToggleLanguage}
              lang={text.switchLangAttr}
            >
              {text.switchLabel}
            </button>
            <Link className="nav-signin" to="/login">
              {text.signIn}
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </nav>
        </div>
      </header>
      <main>
        <section className="shop-hero">
          <div className="shop-intro">
            <p className="seller-audience">
              <Store size={16} className="shrink-0" aria-hidden="true" />
              {text.audience}
            </p>
            <h1>
              {text.headline}
              <br />
              <span>{text.accent}</span>
            </h1>
            <p className="hero-description">{text.intro}</p>
            <div className="hero-actions">
              <Link className="shop-action action-dashboard" to="/login">
                {text.signIn}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <a className="shop-action" href="#features">
                {text.start}
                <ArrowRight size={17} aria-hidden="true" />
              </a>
            </div>
            <p className="seller-channels">
              Telegram <span>·</span> MMK <span>·</span> English / မြန်မာ
            </p>
          </div>
          <TelegramOrderScene text={text} />{' '}
        </section>
        <section id="features" className="workflow-section">
          <div className="section-heading">
            <h2>{text.workflow}</h2>
            <p>{text.workflowIntro}</p>
          </div>
          <div className="workflow-explorer">
            {' '}
            <div className="workflow-grid">
              {text.steps.map(([title, description], i) => (
                <article className="workflow-step" key={title} data-active={i === step}>
                  <div className="step-copy">
                    <span className="step-number">0{i + 1}</span>
                    <div>
                      <h3>
                        <button
                          type="button"
                          aria-pressed={i === step}
                          className="min-h-10 text-left hover:underline aria-pressed:text-suite"
                          onClick={() => setStep(i)}
                        >
                          {title}
                        </button>
                      </h3>
                      <p>{description}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <figure className="order-walkthrough">
              <div aria-live="polite">
                <WorkflowPreview step={step} text={text} />
              </div>
              <figcaption className="mt-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-text-secondary">{text.mockLabel}</p>
                  <strong>{text.steps[step]?.[0]}</strong>
                </div>
                <button
                  type="button"
                  className="shop-action shrink-0"
                  onClick={() => setStep((step + 1) % text.steps.length)}
                  aria-label={text.steps[(step + 1) % text.steps.length]?.[0]}
                >
                  {step + 1} / {text.steps.length}
                  <ArrowRight size={16} aria-hidden />
                </button>
              </figcaption>
            </figure>
          </div>{' '}
        </section>
        <section className="value-section">
          <h2>{text.heading}</h2>
          <div className="value-grid">
            {text.cards.map(([name, title, body], index) => (
              <article key={name}>
                <span className="value-icon" aria-hidden="true">
                  {index === 0 ? (
                    <Send size={20} />
                  ) : index === 1 ? (
                    <Package size={20} />
                  ) : (
                    <Truck size={20} />
                  )}
                </span>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="questions" className="questions-section">
          <h2>{text.faq}</h2>
          <div>
            {text.answers.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="closing-section">
          <h2>{text.cta}</h2>
          <p>{text.ctaBody}</p>
          <Link className="shop-action action-dashboard" to="/login">
            {text.signIn}
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </section>
      </main>
      <footer className="landing-footer">
        <div>
          <BrandMark />
          <p>{text.footer}</p>
        </div>
        <Link to="/login">{text.signIn}</Link>
        <span>© {new Date().getFullYear()} Ordexa</span>
      </footer>
    </div>
  )
}
