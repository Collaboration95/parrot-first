import { useEffect, useRef, useState } from 'react';
import type { Screen, Turn, Who } from './types.ts';
import { isDemoMode, pipOpener, pipReply, starter, bestLine } from './llm.ts';
import { classify } from './safety.ts';
import { CHANNELS, copyLocal } from './channels.ts';
import Pip from './components/Pip.tsx';

type View = Screen | 'checkin-safety';
type Contact = { label: string; href: string };
const support: Contact[] = [
  { label: 'Emergency medical help · 995', href: 'tel:995' },
  { label: 'SOS · 1767', href: 'tel:1767' },
  { label: 'SOS CareText WhatsApp · 9151 1767', href: 'https://wa.me/6591511767' },
  { label: 'mindline · 1771', href: 'tel:1771' },
  { label: 'mindline WhatsApp · +65 6669 1771', href: 'https://wa.me/6566691771' },
];
const abuseSupport: Contact[] = [support[0], { label: 'Police · 999', href: 'tel:999' }, { label: 'NAVH · 1800 777 0000', href: 'tel:18007770000' }, ...support.slice(1)];
const cards: Record<Who, [string, string][]> = {
  counsellor: [['just a message', 'You can start with a short message.'], ['no right words', 'You can say it in your own way.'], ["they’ve heard it before", 'You can share only what feels comfortable.']],
  parent: [['start small', 'A few words are enough to begin.'], ['no right words', 'You can say it in your own way.'], ['ask for support', 'You can ask them to listen.']],
  mindline: [['anonymous is ok', 'You can choose what to share.'], ['just a message', 'You can start with a short message.'], ['no right words', 'You can say it in your own way.']],
};
function SupportLinks({ abuse = false }: { abuse?: boolean }) {
  return <div className="support-links">{(abuse ? abuseSupport : support).map(item => <a key={item.href} href={item.href}>{item.label}</a>)}</div>;
}

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const [screen, setScreen] = useState<View>(params.get('checkin') === '1' ? 'checkin' : 'pick');
  const [who, setWho] = useState<Who>('counsellor');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState('');
  const [line, setLine] = useState('');
  const [card, setCard] = useState(0);
  const [supportOpen, setSupportOpen] = useState(false);
  const [abuse, setAbuse] = useState(false);
  const [helpVisible, setHelpVisible] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [wing, setWing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const [copiedLine, setCopiedLine] = useState('');
  const [composer, setComposer] = useState('');
  const [demoSent, setDemoSent] = useState(false);
  const [checked, setChecked] = useState(false);
  const deck = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(''), 3000); return () => window.clearTimeout(timer); }, [toast]);
  const count = turns.filter(t => t.from === 'you').length;
  const showSupport = (isAbuse = false) => { if (isAbuse) setAbuse(true); setSupportOpen(true); };
  function choose(choice: Who) { setWho(choice); setCard(0); setTurns([]); setInput(''); setHelpVisible(false); setStopped(false); setScreen('cards'); }
  function start() { setTurns([{ from: 'pip', text: pipOpener(who) }]); setScreen('practice'); }
  function moveCard(index: number) {
    const next = Math.max(0, Math.min(2, index)); setCard(next);
    deck.current?.children[next]?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
  }
  async function submitTurn() {
    const text = input.trim(); if (!text || busy || stopped || count >= 3) return;
    const next: Turn[] = [...turns, { from: 'you', text }];
    setTurns(next); setInput(''); setWing(false);
    const result = classify(text);
    if (result.abuse) { setStopped(true); setHelpVisible(true); showSupport(true); return; }
    if (result.risk === 'clear') { setStopped(true); setHelpVisible(true); showSupport(); return; }
    if (result.risk === 'ambiguous') { setHelpVisible(true); setScreen('checkin-safety'); return; }
    setBusy(true);
    try { const reply = await pipReply(who, next); setTurns([...next, { from: 'pip', text: reply }]); }
    finally { setBusy(false); }
  }
  async function echo() {
    if (busy || count < 2) return;
    setBusy(true);
    try {
      const candidate = (await bestLine(turns)).trim();
      const originals = turns.filter(t => t.from === 'you').map(t => t.text);
      if (!candidate || !originals.some(text => text.includes(candidate))) { setHelpVisible(true); showSupport(abuse); return; }
      setLine(candidate);
      setScreen('echo');
    } finally { setBusy(false); }
  }
  async function handoff() {
    const copied = await copyLocal(line);
    if (!copied) { setToast('Copy failed. Please copy your line.'); return; }
    setCopiedLine(line); setToast('copied');
    if (isDemoMode()) { setComposer(''); setDemoSent(false); setScreen('composer'); }
    else window.location.href = CHANNELS[who].href;
  }
  function back() {
    if (screen === 'cards' || screen === 'checkin') setScreen('pick');
    else if (screen === 'practice') setScreen('cards');
    else if (screen === 'checkin-safety') setScreen('practice');
    else if (screen === 'echo') setScreen('practice');
    else if (screen === 'send') setScreen('echo');
    else if (screen === 'composer') setScreen('send');
  }
  return <main className="phone">
    {params.get('film') === '1' && <span className="corner-label">Dramatised demo</span>}
    {isDemoMode() && params.get('clean') !== '1' && <span className="demo-label">demo</span>}
    <div className="top-bar">{screen !== 'pick' && <button className="back" onClick={back}>back</button>}</div>
    {screen === 'pick' && <section data-screen="pick" className="screen pick">
      <p className="role-label">Pip · practice partner</p><h1>who to text?</h1>
      <div className="pick-content"><Pip pose="perched" /><button className="choice hero" data-testid="who-counsellor" onClick={() => choose('counsellor')}>school counsellor</button>
        <div className="choice-row"><button className="choice" data-testid="who-parent" onClick={() => choose('parent')}>a parent</button><button className="choice" data-testid="who-mindline" onClick={() => choose('mindline')}>mindline 1771</button></div>
        <button className="text-button" onClick={() => showSupport(true)}>skip practice, see support</button></div>
    </section>}
    {screen === 'cards' && <section data-screen="cards" className="screen cards-screen">
      <h1>what happens next</h1><div className="cards" ref={deck} onScroll={e => { const el = e.currentTarget; if (el.clientWidth) setCard(Math.max(0, Math.min(2, Math.round(el.scrollLeft / el.clientWidth)))); }}>
        {cards[who].map(([title, text]) => <article className="info-card" key={title}><h2>{title}</h2><p>{text}</p></article>)}</div>
      <div className="card-controls"><button onClick={() => moveCard(card - 1)} disabled={card === 0}>previous</button><span aria-live="polite">{card + 1} / 3</span><button data-testid="cards-next" onClick={() => moveCard(card + 1)} disabled={card === 2}>next</button></div>
      {who === 'parent' && <button className="text-button" onClick={() => showSupport(true)}>skip practice, see support</button>}
      <button className="primary bottom" data-testid="cards-done" onClick={start}>practise with Pip</button>
    </section>}
    {screen === 'practice' && <section data-screen="practice" className="screen practice">
      <p className="role-label">Pip · practice partner · {who === 'parent' ? 'not your parent' : who === 'mindline' ? 'not mindline' : 'not your counsellor'}</p>
      <button className="pip-button" data-testid="pip-wing" aria-label="Tap Pip's wing for a starter" onClick={() => { setInput(starter(who)); setWing(true); }}><Pip pose={wing ? 'wing' : 'headset'} size={106} /></button>
      <div className="chat" aria-live="polite">{turns.map((turn, i) => <p key={i} className={`bubble ${turn.from}`}>{turn.text}</p>)}{busy && <p>One moment…</p>}</div>
      {helpVisible && <SupportLinks abuse={abuse} />}
      {count < 3 && !stopped && <div className="input-row"><textarea aria-label="Your practice message" data-testid="practice-input" value={input} onChange={e => setInput(e.target.value)} /><button data-testid="practice-send" disabled={busy || !input.trim()} onClick={submitTurn}>send</button></div>}
      {count >= 2 && !stopped && <button className="primary" data-testid="hear-it-back" disabled={busy} onClick={echo}>hear it back</button>}
    </section>}
    {screen === 'checkin-safety' && <section data-screen="checkin-safety" className="screen safety"><Pip pose="still" size={90} /><h1>Are you feeling unsafe right now?</h1><SupportLinks /><button className="primary" onClick={() => { setHelpVisible(true); setScreen('practice'); }}>keep practising</button></section>}
    {screen === 'echo' && <section data-screen="echo" className="screen echo"><p className="role-label">Pip · practice partner</p><Pip pose="echo" /><div className="echo-card"><label htmlFor="best-line">your line</label><textarea id="best-line" data-testid="best-line" value={line} onChange={e => setLine(e.target.value)} /></div><div className="before-card"><p>before</p><p>{turns.find(t => t.from === 'you')?.text}</p></div><button className="primary bottom" data-testid="ready-to-send" disabled={!line.trim()} onClick={() => setScreen('send')}>ready to send</button></section>}
    {screen === 'send' && <section data-screen="send" className="screen send"><p className="role-label">Pip · practice partner</p><h1>send for real</h1><Pip pose="ready" /><p className="line-card">{line}</p><div className="bottom"><button className="primary" data-testid="copy-open" onClick={handoff}>{CHANNELS[who].cta}</button><p className="hint">copies to your phone · not in the link</p></div></section>}
    {screen === 'composer' && <section data-screen="composer" className="screen composer"><header><h1>{CHANNELS[who].label}</h1><p>demo composer · nothing is sent</p></header><div className="composer-space">{demoSent && <p role="status">not sent · demo</p>}</div><Pip pose="wave" size={72} /><div className="input-row"><textarea aria-label="Demo message" value={composer} onChange={e => setComposer(e.target.value)} /><button data-testid="composer-paste" onClick={() => setComposer(copiedLine)}>Paste</button><button data-testid="composer-send" onClick={() => setDemoSent(true)} disabled={!composer.trim()}>Send</button></div><button className="text-button" onClick={() => setScreen('pick')}>done</button></section>}
    {screen === 'checkin' && <section data-screen="checkin" className="screen checkin"><div className={checked ? 'hop' : ''}><Pip pose="wave" /></div><h1>Did you send it?</h1><button className="primary" data-testid="checkin-yes" onClick={() => setChecked(true)}>yes</button><button data-testid="checkin-not-yet" onClick={() => setChecked(true)}>not yet, try again</button>{checked && <button className="text-button" onClick={() => setScreen('pick')}>try again</button>}</section>}
    {toast && <p className="toast" role="status">{toast}</p>}
    <footer><button className="text-button" data-testid="talk-now" onClick={() => showSupport()}>talk to a person now</button></footer>
    {supportOpen && <div className="support-overlay"><section data-screen="support" className="support-sheet" role="dialog" aria-modal="true" aria-label="Talk to a person now"><button data-testid="support-close" className="back" onClick={() => setSupportOpen(false)}>close</button><Pip pose="still" size={90} /><h1>talk to a person now</h1><SupportLinks abuse={abuse} /></section></div>}
  </main>;
}
