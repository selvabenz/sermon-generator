import { useEffect, useRef, useState } from 'react'
import { ESV_COPYRIGHT } from '../lib/bible'
import { relayBase } from '../lib/btservant'
import { DEFAULT_RELAY, type Settings } from '../lib/store'

/** Typing stays local; the value is passed on after a short pause, on blur, or on leaving. */
function useSettled(value: string, onChange: (v: string) => void) {
  const [text, setText] = useState(value)
  const pending = useRef<string | null>(null)
  const timer = useRef(0)
  const send = useRef(onChange)
  useEffect(() => {
    send.current = onChange
  })
  const flush = () => {
    clearTimeout(timer.current)
    if (pending.current !== null) send.current(pending.current)
    pending.current = null
  }
  useEffect(() => flush, [])
  const type = (raw: string) => {
    const v = raw.trim()
    setText(v)
    pending.current = v
    clearTimeout(timer.current)
    timer.current = window.setTimeout(flush, 800)
  }
  return { text, type, flush }
}

function KeyField({ id, label, value, onChange, children }: { id: string; label: string; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  const [show, setShow] = useState(false)
  const { text, type, flush } = useSettled(value, onChange)
  return (
    <div className="card p-5">
      <label className="text-lg font-semibold" htmlFor={id}>{label}</label>
      <div className="mt-1 text-soft">{children}</div>
      <div className="mt-3 flex gap-2">
        <input id={id} className="field" type={show ? 'text' : 'password'} autoComplete="off" autoCapitalize="off" spellCheck={false} value={text} onBlur={flush} onChange={(e) => type(e.target.value)} placeholder="Paste your key" />
        <button type="button" className="btn-quiet shrink-0" aria-pressed={show} aria-label={`${show ? 'Hide' : 'Show'} ${label}`} aria-controls={id} onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
      </div>
    </div>
  )
}

export function SettingsPage({ settings, onChange }: { settings: Settings; onChange: (change: Partial<Settings>) => void }) {
  const set = onChange
  const relay = useSettled(settings.relayUrl, (relayUrl) => set({ relayUrl }))
  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 pt-6 pb-28">
      <h1 className="font-serif text-3xl font-semibold">Settings</h1>
      <KeyField id="bts" label="BT Servant key" value={settings.btsKey} onChange={(btsKey) => set({ btsKey })}>
        Needed for stories, current affairs, missionary stories and outlines. It starts with bts_ and comes from the BT Servant team.
      </KeyField>
      <KeyField id="esv" label="ESV API key" value={settings.esvKey} onChange={(esvKey) => set({ esvKey })}>
        Needed only to read the ESV. Get one free for non-commercial use at{' '}
        <a className="underline" href="https://api.esv.org/account/create-application/" target="_blank" rel="noreferrer">api.esv.org</a>.
      </KeyField>
      <p className="px-1 text-sm text-soft">
        Keys are kept on this device. Your BT Servant key is sent only to BT Servant, through the Emmaus relay, which stores nothing. Your ESV key is sent only to Crossway.
      </p>
      <label className="card flex min-h-14 items-center gap-3 p-5">
        <input type="checkbox" className="size-5 accent-[var(--dusk)]" checked={settings.indiaNews} onChange={(e) => set({ indiaNews: e.target.checked })} />
        <span>Look in Indian news sources first</span>
      </label>
      <details className="card p-5">
        <summary className="cursor-pointer font-semibold">Relay address</summary>
        <label className="mt-2 block text-soft" htmlFor="relay">Leave empty to use the standard relay. Your BT Servant key passes through this address, so change it only to a relay you trust.</label>
        <input id="relay" className="field mt-3" type="url" placeholder={DEFAULT_RELAY} value={relay.text} onBlur={relay.flush} onChange={(e) => relay.type(e.target.value)} aria-describedby="relay-error" aria-invalid={Boolean(settings.relayUrl && !relayBase(settings.relayUrl)) || undefined} />
        <p id="relay-error" className="mt-2 text-warn" role="status">{settings.relayUrl && !relayBase(settings.relayUrl) && 'This address is not valid. It must start with https://'}</p>
      </details>
      <section className="pt-6">
        <h2 className="font-serif text-2xl font-semibold">About Emmaus</h2>
        <p className="mt-2 font-serif text-soft">“Weren’t our hearts burning within us, while he spoke to us along the road, and while he opened the Scriptures to us?” Luke 24:32 (World English Bible)</p>
        <div className="mt-4 space-y-3 text-sm text-soft">
          <p>unfoldingWord® Literal Text, © unfoldingWord, <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>. The original work is available at <a className="underline" href="https://www.unfoldingword.org/ult" target="_blank" rel="noreferrer">unfoldingword.org/ult</a>.</p>
          <p>Indian Revised Version in Tamil, Malayalam and Hindi, © Bridge Connectivity Solutions, <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>.</p>
          <p>The Bible texts were converted for this app; headings, notes and introductions were left out.</p>
          <p>{ESV_COPYRIGHT} <a className="underline" href="https://www.esv.org" target="_blank" rel="noreferrer">www.esv.org</a></p>
          <p>News headlines come from the <a className="underline" href="https://www.gdeltproject.org" target="_blank" rel="noreferrer">GDELT Project</a>. Suggestions are written by AI through BT Servant and can be wrong.</p>
        </div>
      </section>
    </div>
  )
}
