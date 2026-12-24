import { ArrowRight, Check, PackageOpen, RotateCcw, ClipboardCheck, Send } from 'lucide-react'
import { useState } from 'react'
import type { LandingCopy } from '../data/landing-copy'

const QUANTITIES = [8, 8, 8, 6] as const
const CHANGES = ['+8', '0', '0', '−2'] as const

interface StockDemoProps {
  text: LandingCopy
}

export function StockDemo({ text }: StockDemoProps) {
  const [step, setStep] = useState(0)

  const icons = [PackageOpen, Send, ClipboardCheck, Check]
  const ActionIcon = step === 3 ? RotateCcw : ArrowRight

  return (
    <section
      id="demo"
      aria-labelledby="demo-title"
      tabIndex={-1}
      className="isolate mx-auto max-w-6xl scroll-mt-24 px-5 pb-20 sm:px-8"
    >
      <header className="demo-heading md:flex md:items-end md:justify-between md:gap-10">
        <h2 id="demo-title">{text.demo}</h2>
        <p>{text.intro}</p>
      </header>
      <div className="mt-8 grid overflow-hidden rounded-3xl border border-border-card bg-surface shadow-lg md:grid-cols-[2fr_3fr]">
        <div className="flex items-center gap-4 bg-surface-shell p-4 md:flex-col md:justify-center md:gap-7 md:p-8 md:text-center">
          <svg
            aria-hidden="true"
            viewBox="0 0 260 240"
            className="w-20 shrink-0 drop-shadow-xl md:w-full md:max-w-64"
          >
            <defs>
              <linearGradient id="cotton" x2="1" y2=".35">
                <stop stopColor="#151517" />
                <stop offset=".27" stopColor="#343437" />
                <stop offset=".55" stopColor="#242426" />
                <stop offset="1" stopColor="#101012" />
              </linearGradient>
            </defs>
            <path
              fill="url(#cotton)"
              d="M97 12Q130 24 163 12L212 33 256 91 211 119 193 96 196 223Q130 232 64 223L67 96 49 119 4 91 48 33Z"
            />
            <path fill="#101012" d="M97 12Q130 24 163 12Q158 41 130 41T97 12" />
            <path
              fill="none"
              stroke="#49494d"
              strokeWidth="2"
              d="M92 14C99 59 161 59 168 14M65 216Q130 225 195 216M10 84L54 112M250 84L206 112"
            />
            <path
              fill="#000"
              opacity=".23"
              d="M67 96L51 42 64 105ZM193 96L209 42 196 105ZM66 206L81 133 69 155ZM194 188L178 118 192 144Z"
            />
            <path fill="white" d="M153 77L175 68 170 88 163 82 171 73 160 80Z" />
          </svg>
          <div>
            <span className="font-mono text-xs text-muted-text">SKU / 001</span>
            <h3 className="mt-1 text-lg font-bold md:text-2xl">{text.item}</h3>
            <p className="text-sm text-muted-text">{text.variant} · 18,000 MMK</p>
          </div>
        </div>
        <div className="min-w-0 p-5 sm:p-9">
          <div className="flex items-center justify-between gap-2 text-sm">
            <strong>{text.ledger}</strong>
            <span className="text-muted-text">{text.sample}</span>
          </div>
          <div
            aria-live="polite"
            aria-atomic="true"
            className="my-5 flex items-center justify-between gap-3"
          >
            <span className="font-medium">{text.available}</span>
            <div className="flex items-baseline gap-2">
              <b className="text-6xl tracking-tight tabular-nums">{QUANTITIES[step]}</b>
              {text.units}
            </div>
            <span className="sr-only">
              {text.events[step]} {CHANGES[step]}
            </span>
          </div>
          <button
            type="button"
            className={`stock-demo-action ${step === 2 ? 'action-confirm' : 'action-demo'} flex min-h-14 w-full items-center justify-between gap-3 px-6 py-3 text-left text-sm font-semibold`}
            onClick={() => setStep((current) => (current + 1) % QUANTITIES.length)}
          >
            {text.actions[step]}
            <ActionIcon size={19} className="shrink-0" aria-hidden="true" />
          </button>
          <h3 className="mt-7 border-b border-border-card pb-3 text-sm font-semibold">
            {text.history}
          </h3>
          <ol className="min-h-44 divide-y divide-border-card">
            {text.events.slice(0, step + 1).map((event, index) => {
              const Icon = icons[index]
              return (
                <li
                  key={event}
                  className="flex min-h-11 items-center gap-3 py-2 text-sm text-muted-text last:text-text-body"
                >
                  <Icon size={17} className="shrink-0" aria-hidden="true" />
                  <div>
                    <span>{event}</span>
                    {index === 2 && step === 2 && (
                      <p className="text-xs leading-6 text-muted-text">{text.cartNote}</p>
                    )}
                  </div>
                  <b className="ml-auto tabular-nums">{CHANGES[index]}</b>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
