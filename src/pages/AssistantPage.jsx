import { useState } from "react";
import { Bot, LoaderCircle, Send, Sprout, UserRound } from "lucide-react";
import Notice from "../components/Notice.jsx";
import PageHeader from "../components/PageHeader.jsx";
import { api } from "../lib/api.js";

const suggestions = [
  "What should I check before watering my crop?",
  "How can I reduce stress during a hot week?",
  "What details help identify a crop problem?",
];

export default function AssistantPage() {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function ask(event) {
    event?.preventDefault();
    const text = question.trim();
    if (!text || loading) return;
    setQuestion("");
    setError("");
    setMessages((items) => [...items, { role: "user", text }]);
    setLoading(true);
    try {
      const data = await api("/assistant", { method: "POST", body: JSON.stringify({ message: text }) });
      setMessages((items) => [...items, { role: "assistant", text: data.answer, model: data.model }]);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <PageHeader eyebrow="LOCAL FARMING ASSISTANT" title="Ask, learn, and plan." description="A locally run Qwen model can help with general farming questions — without sending prompts to a cloud AI service." />
      <section className="assistant-layout">
        <div className="card chat-card">
          <div className="chat-header"><span className="assistant-avatar"><Bot size={21} /></span><div><h2>Agrotech field assistant</h2><p><span className="status-dot" /> Local Ollama · Qwen 2.5 3B</p></div><span className="local-pill">LOCAL</span></div>
          <div className="chat-messages" aria-live="polite">
            <div className="chat-message assistant-message"><span className="message-avatar"><Sprout size={17} /></span><div><p>Hi there. I can help think through general crop and field questions. Share your crop, growth stage, and local conditions for more useful context. I can’t diagnose disease or replace local expert advice.</p></div></div>
            {messages.map((message, index) => (
              <div className={`chat-message ${message.role === "user" ? "user-message" : "assistant-message"}`} key={`${message.role}-${index}`}>
                <span className="message-avatar">{message.role === "user" ? <UserRound size={17} /> : <Sprout size={17} />}</span>
                <div><p>{message.text}</p>{message.model && <small>Answered locally with {message.model}</small>}</div>
              </div>
            ))}
            {loading && <div className="chat-message assistant-message"><span className="message-avatar"><Sprout size={17} /></span><div className="typing-state"><LoaderCircle className="spin" size={17} /> Thinking locally…</div></div>}
            {messages.length === 0 && <div className="suggestion-list"><span>TRY ASKING</span>{suggestions.map((suggestion) => <button key={suggestion} onClick={() => setQuestion(suggestion)}>{suggestion}</button>)}</div>}
          </div>
          {error && <div className="chat-error"><Notice kind="error">{error} <span>See local setup in the README.</span></Notice></div>}
          <form className="chat-composer" onSubmit={ask}>
            <label className="sr-only" htmlFor="assistant-question">Ask a farming question</label>
            <input id="assistant-question" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Ask a farming question…" maxLength={2000} />
            <button type="submit" className="button button-primary send-button" disabled={!question.trim() || loading} aria-label="Send question"><Send size={18} /></button>
          </form>
          <p className="chat-privacy">Prompts are sent only to your configured local Ollama server. No cloud fallback.</p>
        </div>
        <aside className="assistant-side">
          <div className="card assistant-guidelines"><span className="soft-icon"><Sprout size={20} /></span><h2>Get more useful answers</h2><ul><li>Name the crop and growth stage.</li><li>Describe the soil and recent weather.</li><li>Ask one clear question at a time.</li></ul></div>
          <div className="assistant-safety"><strong>Use your judgment.</strong><p>AI can make mistakes. For pest or disease treatment, follow local guidance and product labels. Never use an AI answer as an emergency or chemical-use instruction.</p></div>
        </aside>
      </section>
    </>
  );
}
