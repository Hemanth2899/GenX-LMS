import { useEffect, useRef, useState } from 'react';
import { loadContext, reply } from '../../services/assistant';
import { Status, useAsync } from '../../components/ui';

const CHIPS = ['What are my weak topics?', 'What is due soon?', 'Any quizzes waiting?', 'Make me a study plan', 'How am I doing?'];

export default function AIAssistant() {
  const { data: ctx, loading, error } = useAsync(loadContext, []);
  const [messages, setMessages] = useState([{ from: 'bot', text: 'Hi! I am your study assistant 🤖. I answer using your real quiz scores, assessments and courses. Ask me something or tap a suggestion.' }]);
  const [input, setInput] = useState('');
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const ask = (text) => {
    const q = text.trim();
    if (!q || !ctx) return;
    setMessages((m) => [...m, { from: 'me', text: q }, { from: 'bot', text: reply(q, ctx) }]);
    setInput('');
  };

  return (
    <Status loading={loading} error={error}>
      <div className="card chat">
        <div className="chat-log">{messages.map((m, i) => <div key={i} className={`bubble ${m.from}`}>{m.text}</div>)}<div ref={end} /></div>
        <div className="tabs" style={{ marginTop: '.8rem' }}>{CHIPS.map((c) => <button key={c} onClick={() => ask(c)}>{c}</button>)}</div>
        <form className="row" onSubmit={(e) => { e.preventDefault(); ask(input); }}>
          <input placeholder="Ask about your courses, quizzes or deadlines…" value={input} onChange={(e) => setInput(e.target.value)} />
          <button className="btn" style={{ flex: '0 0 auto' }}>Send</button>
        </form>
      </div>
    </Status>
  );
}
