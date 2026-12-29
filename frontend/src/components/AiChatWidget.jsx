import { useEffect, useRef, useState } from 'react';
import { aiChatApi } from '../services/aiApi';

export default function AiChatWidget({ currentUser, onOpenAuth }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [isSending, setIsSending] = useState(false);
  const endOfMessagesRef = useRef(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const text = question.trim();
    if (!text || !currentUser || isSending) return;

    const history = messages.slice(-8).map(({ role, content }) => ({
      role,
      content,
    }));
    setQuestion('');
    setError('');
    setNotice('');
    setIsSending(true);

    try {
      const result = await aiChatApi.send(text, history);
      setMessages((current) => [
        ...current,
        { role: 'user', content: text },
        { role: 'assistant', content: result.answer },
      ]);
      setNotice(result.warning || '');
    } catch (sendError) {
      setQuestion(text);
      setError(sendError.message);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <>
      {isOpen && (
        <section
          aria-label="Chat Asisten AI"
          className="fixed bottom-20 right-4 z-40 flex h-[min(32rem,calc(100vh-7rem))] w-[calc(100vw-2rem)] max-w-sm flex-col border border-[#0A0A0A]/20 bg-white shadow-2xl"
        >
          <header className="flex items-center justify-between border-b border-[#0A0A0A]/15 bg-[#0A0A0A] p-4 text-white">
            <div>
              <h2 className="text-sm font-bold">Asisten AI PedalRaya</h2>
              <p className="mt-1 text-[11px] text-white/70">
                Diproses Gemini · jangan kirim rahasia
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup chat"
              className="px-2 py-1 text-lg text-white/70 hover:text-white"
            >
              ×
            </button>
          </header>

          <div
            className="flex-1 space-y-3 overflow-y-auto p-4"
            aria-live="polite"
          >
            {messages.length === 0 && (
              <p className="border border-[#0A0A0A]/10 bg-[#F4F4F4] p-3 text-sm leading-relaxed text-[#525252]">
                Halo! Tanyakan apa saja. Saya bisa membantu, tetapi tidak selalu
                benar dan tidak memiliki akses ke data terbaru atau database
                PedalRaya. Pesan dikirim ke layanan Gemini; jangan sertakan
                kata sandi atau informasi rahasia.
              </p>
            )}
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`max-w-[90%] whitespace-pre-wrap break-words p-3 text-sm leading-relaxed ${
                  message.role === 'user'
                    ? 'ml-auto bg-[#0A0A0A] text-white'
                    : 'border border-[#0A0A0A]/10 bg-[#F4F4F4] text-[#0A0A0A]'
                }`}
              >
                {message.content}
              </div>
            ))}
            {isSending && (
              <p className="text-xs text-[#525252]" role="status">
                AI sedang menyiapkan jawaban...
              </p>
            )}
            {notice && (
              <p className="text-xs text-amber-800" role="status">
                {notice}
              </p>
            )}
            {error && (
              <p className="text-xs font-semibold text-red-700" role="alert">
                {error}
              </p>
            )}
            <div ref={endOfMessagesRef} />
          </div>

          {currentUser ? (
            <form onSubmit={handleSubmit} className="border-t border-[#0A0A0A]/15 p-3">
              <label htmlFor="ai-chat-question" className="sr-only">
                Tulis pertanyaan
              </label>
              <textarea
                id="ai-chat-question"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                maxLength={2000}
                rows={2}
                placeholder="Tulis pertanyaan..."
                className="w-full resize-none border border-[#0A0A0A]/20 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A0A0A]"
              />
              <div className="mt-2 flex items-center justify-between gap-3">
                <span className="text-[10px] text-[#737373]">
                  Maks. 2000 karakter
                </span>
                <button
                  type="submit"
                  disabled={!question.trim() || isSending}
                  className="bg-[#8BFF00] px-4 py-2 text-xs font-bold text-[#0A0A0A] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSending ? 'Mengirim...' : 'Kirim'}
                </button>
              </div>
            </form>
          ) : (
            <div className="border-t border-[#0A0A0A]/15 p-4">
              <p className="mb-3 text-xs text-[#525252]">
                Login diperlukan untuk mengirim pesan ke asisten AI.
              </p>
              <button
                type="button"
                onClick={onOpenAuth}
                className="bg-[#8BFF00] px-4 py-2 text-xs font-bold text-[#0A0A0A]"
              >
                Masuk / Daftar
              </button>
            </div>
          )}
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Tutup chat AI' : 'Buka chat AI'}
        className="fixed bottom-4 right-4 z-40 flex items-center gap-2 border-2 border-[#0A0A0A] bg-[#8BFF00] px-4 py-3 text-sm font-extrabold text-[#0A0A0A] shadow-lg hover:bg-[#78dc00]"
      >
        <span aria-hidden="true">✦</span>
        Tanya AI
      </button>
    </>
  );
}
