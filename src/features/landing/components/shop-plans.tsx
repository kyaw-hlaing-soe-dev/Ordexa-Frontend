import { ArrowUpRight, Check, Layers, Minus, Network, Store } from 'lucide-react'
import type { LandingCopy } from '../data/landing-copy'

const planIcons = { Free: Store, Pro: Layers, Business: Network }

export function ShopPlans({ text }: { text: LandingCopy }) {
  return (
    <section
      id="plans"
      className="scroll-mt-20 border-y border-border-card bg-surface px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      aria-labelledby="shop-plans-title"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-5">
          <h2 id="shop-plans-title" className="text-2xl font-semibold text-text-body sm:text-3xl">
            {text.plansHeading}
          </h2>
          <a
            className="inline-flex min-h-10 items-center gap-2 rounded-ds-md border border-border-control px-4 py-2 font-medium text-brand hover:bg-brand-soft"
            href="#features"
          >
            {text.start}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          {text.plans.map(({ name, audience, features, exclusion }) => {
            const Icon = planIcons[name]
            const featured = name === 'Pro'
            return (
              <article
                key={name}
                data-plan={name}
                className={`rounded-ds-lg border p-6 shadow-sm sm:p-7 ${featured ? 'border-brand bg-brand-soft' : 'border-border-card bg-surface'}`}
              >
                <div className="flex items-center gap-3 text-brand">
                  <Icon size={22} strokeWidth={1.7} aria-hidden="true" />
                  <h3 className="text-xl font-semibold text-text-body" lang="en">
                    {name}
                  </h3>
                </div>
                <p className="mt-4 min-h-12 leading-6 text-muted-text">{audience}</p>
                <ul className="mt-6 grid gap-3 border-t border-border-card pt-5">
                  {features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-sm leading-6 text-text-body"
                    >
                      <Check aria-hidden="true" className="mt-1 shrink-0 text-success" size={16} />
                      {feature}
                    </li>
                  ))}
                  {exclusion && (
                    <li className="flex items-start gap-2.5 text-sm leading-6 text-muted-text">
                      <Minus aria-hidden="true" className="mt-1 shrink-0" size={16} />
                      {exclusion}
                    </li>
                  )}
                </ul>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
