import { useState, useRef, useEffect } from 'react';
import { iaApi } from '../../api/ia.api';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

// ─── Chat flotante del asistente IA ──────────────────────────────────────────
export const ChatAsistente = () => {
  const [open, setOpen]       = useState(false);
  const [input, setInput]     = useState('');
  const [loading, setLoading] = useState(false);
  const [historial, setHistorial] = useState<ChatMessage[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [historial]);

  const enviar = async () => {
    if (!input.trim() || loading) return;
    const msg = input.trim();
    setInput('');
    setLoading(true);
    const nuevo = [...historial, { role: 'user' as const, content: msg }];
    setHistorial(nuevo);
    try {
      const respuesta = await iaApi.chat(msg, historial);
      setHistorial([...nuevo, { role: 'assistant', content: respuesta }]);
    } catch {
      setHistorial([...nuevo, { role: 'assistant', content: 'Error al conectar con el asistente. Intenta de nuevo.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Botón flotante */}
      <button
        onClick={() => setOpen((p) => !p)}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 shadow-lg hover:bg-blue-700 transition-all"
        title="Asistente ROCAP"
      >
        {open ? (
          <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <span className="text-2xl">🤖</span>
        )}
      </button>

      {/* Panel de chat */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-80 rounded-2xl border border-slate-200 bg-white shadow-2xl flex flex-col" style={{ height: '420px' }}>
          <div className="flex items-center gap-3 rounded-t-2xl bg-blue-600 px-4 py-3">
            <span className="text-xl">🤖</span>
            <div>
              <p className="text-sm font-semibold text-white">Asistente ROCAP</p>
              <p className="text-xs text-blue-200">¿En qué puedo ayudarte?</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
            {historial.length === 0 && (
              <div className="text-xs text-slate-400 text-center pt-4">
                Pregúntame sobre nuestros servicios de análisis ambiental 🌿
              </div>
            )}
            {historial.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white rounded-br-sm'
                    : 'bg-slate-100 text-slate-700 rounded-bl-sm'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-slate-100 rounded-2xl rounded-bl-sm px-3 py-2 text-xs text-slate-400">
                  Escribiendo...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="border-t border-slate-100 p-3 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && enviar()}
              placeholder="Escribe tu consulta..."
              className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-400"
            />
            <button
              onClick={enviar}
              disabled={!input.trim() || loading}
              className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-40 hover:bg-blue-700"
            >
              →
            </button>
          </div>
        </div>
      )}
    </>
  );
};
