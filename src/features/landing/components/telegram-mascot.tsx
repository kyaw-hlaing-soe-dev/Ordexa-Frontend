import { useId, useState } from 'react'
import { Check, Copy, LayoutDashboard, RotateCcw, Send } from 'lucide-react'
import type { LandingCopy } from '../data/landing-copy'

export function TelegramMascot() {
  return (
    <svg viewBox="0 0 106 92" className="mb-2 w-20 sm:w-24" aria-hidden="true">
      <ellipse cx="49" cy="82" rx="24" ry="3" fill="#e2e8f0" />
      <g
        className="telegram-mascot-body"
        stroke="#111111"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d="M32 63q-14 12-18 1t-7-4" fill="none" />
        <path d="m40 71-3 7h-6m25-7 4 7h6" fill="none" />
        <g className="telegram-mascot-hand">
          <path d="M61 59q16 2 19-19" fill="none" strokeWidth="6" />
          <path
            d="m78 43-6-6q-2-4 1-4l5 3-1-10q1-4 4-1l2 8 3-8q3-3 4 1l-2 10 4-3q4-1 3 3l-7 8q-5 5-10-1Z"
            fill="#ffffff"
          />
        </g>
        <rect x="31" y="49" width="34" height="24" rx="10" fill="#229ed9" />
        <path d="m38 61 19-7-5 14-5-5-4 2 1-5" fill="white" stroke="none" />
        <path d="m47 24-3-9" />
        <circle cx="43" cy="13" r="4" fill="#229ed9" />
        <rect x="16" y="31" width="60" height="15" rx="7" fill="#229ed9" />
        <rect x="22" y="23" width="48" height="31" rx="14" fill="#ffffff" />
        <rect x="28" y="29" width="36" height="19" rx="9" fill="#111111" stroke="none" />
        <path d="M34 39q3-6 6 0m10 0q3-6 6 0" stroke="#fff" fill="none" />
      </g>
    </svg>
  )
}

function SocialIcon({ platform }: { platform: 'tiktok' | 'messenger' | 'facebook' }) {
  return (
    <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
      {platform === 'tiktok' && (
        <>
          <path
            d="M20 6v14a6 6 0 1 1-5-6"
            fill="none"
            stroke="#25f4ee"
            strokeWidth="4"
            transform="translate(-1 1)"
          />
          <path
            d="M20 6c0 5 3 7 7 7M20 6v14a6 6 0 1 1-5-6"
            fill="none"
            stroke="#fe2c55"
            strokeWidth="4"
            transform="translate(1)"
          />
          <path
            d="M20 6c0 5 3 7 7 7M20 6v14a6 6 0 1 1-5-6"
            fill="none"
            stroke="white"
            strokeWidth="3"
          />
        </>
      )}
      {platform === 'messenger' && (
        <>
          <path
            d="M16 4C8.8 4 3 9.1 3 15.6c0 3.6 1.8 6.9 4.7 9V29l4.4-2.4c1.2.3 2.5.5 3.9.5 7.2 0 13-5.1 13-11.5S23.2 4 16 4Z"
            fill="white"
          />
          <path d="m8 19 7-7 4 4 5-3-7 7-4-4Z" fill="#5865f2" />
        </>
      )}
      {platform === 'facebook' && (
        <path
          d="M19 29V18h4l.6-5H19V10c0-1.4.4-2 2-2h3V3.4C23.2 3.2 21.5 3 20 3c-4 0-6.5 2.4-6.5 6.7V13H9v5h4.5v11Z"
          fill="white"
        />
      )}
    </svg>
  )
}

export function TelegramOrderScene({ text }: { text: LandingCopy }) {
  const [replay, setReplay] = useState(0)
  const titleId = useId()
  return (
    <figure className="telegram-order-scene" aria-labelledby={titleId}>
      <div className="order-scene-art" key={replay} aria-hidden="true">
        <svg className="order-scene-paths" viewBox="0 0 480 350" fill="none">
          <ellipse
            cx="245"
            cy="183"
            rx="178"
            ry="115"
            stroke="#b8e4ce"
            strokeDasharray="3 9"
            transform="rotate(-18 245 183)"
          />
          <ellipse
            cx="245"
            cy="183"
            rx="125"
            ry="148"
            stroke="#dceee4"
            strokeDasharray="3 9"
            transform="rotate(32 245 183)"
          />
          <path
            d="M85 80Q175 75 240 180M398 90Q320 85 240 180M85 260Q160 265 240 180"
            stroke="#94ceb0"
            strokeWidth="1.5"
            strokeDasharray="4 6"
          />
          {['tiktok', 'messenger', 'facebook'].map((platform) => (
            <g className={`order-packet order-packet-${platform}`} key={platform}>
              <rect x="-11" y="-8" width="22" height="16" rx="4" fill="#34d399" stroke="#076344" />
              <path d="m-7-4 7 5 7-5" stroke="#076344" strokeWidth="1.5" />
            </g>
          ))}
          <path d="m379 252 4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z" fill="#34d399" />
          <circle cx="156" cy="36" r="4" fill="#34d399" />
          <circle cx="334" cy="305" r="3" fill="#9ce9c6" />
        </svg>
        <div className="social-orbit-node social-orbit-tiktok">
          <span className="social-icon">
            <SocialIcon platform="tiktok" />
          </span>
          <span>TikTok</span>
        </div>
        <div className="social-orbit-node social-orbit-messenger">
          <span className="social-icon">
            <SocialIcon platform="messenger" />
          </span>
          <span>Messenger</span>
        </div>
        <div className="social-orbit-node social-orbit-facebook">
          <span className="social-icon">
            <SocialIcon platform="facebook" />
          </span>
          <span>Facebook</span>
        </div>
        <div className="order-scene-mascot">
          <TelegramMascot />
          <span>
            <Send size={14} /> Telegram Bot
          </span>
        </div>
        <div className="order-scene-paste">
          <Copy size={13} />
          {text.botScenePaste}
        </div>
      </div>
      <div className="order-scene-result">
        <span className="order-scene-dashboard">
          <LayoutDashboard size={22} aria-hidden="true" />
        </span>
        <div>
          <strong>Ordexa · Orders</strong>
          <p>{text.stock}</p>
        </div>
        <span className="order-scene-status">
          <Check size={13} aria-hidden="true" />
          {text.save}
        </span>
      </div>
      <figcaption>
        <strong id={titleId}>{text.botSceneTitle}</strong>
        <p>{text.botSceneCaption}</p>
        <button
          className="order-scene-replay"
          type="button"
          onClick={() => setReplay((value) => value + 1)}
        >
          <RotateCcw size={14} aria-hidden="true" />
          {text.botSceneReplay}
        </button>
      </figcaption>
    </figure>
  )
}
