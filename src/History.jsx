import React, { useEffect, useState } from "react";
import { MessageSquarePlus, Sparkles } from "lucide-react";
import { useGlobal } from "./context/global-context.jsx";

export default function History() {
  const [messages, setMessages] = useState([]);
  const hook = useGlobal();

  useEffect(() => {
    const event = { type: "@load_messages" };
    setMessages(hook.dispatch(event));
    // eslint-disable-next-line
  }, []);

  const saveHistory = () => {
    const event = { type: "@save_history" };
    hook.dispatch(event);
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  return (
    <aside className="flex h-screen w-72 flex-col border-r border-white/10 bg-slate-950/95 p-4 text-slate-100">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-300">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <p className="font-semibold">DevfSeek</p>
          <p className="text-xs text-slate-400">Historial de conversaciones</p>
        </div>
      </div>

      <button
        className="mt-5 flex items-center justify-center gap-2 rounded-2xl bg-cyan-600 px-3 py-2.5 text-sm font-medium transition hover:bg-cyan-500"
        onClick={() => saveHistory()}
      >
        <MessageSquarePlus className="h-4 w-4" />
        Nuevo chat
      </button>

      <div className="mt-4 flex-1 overflow-y-auto">
        {hook?.state?.messages?.length ? (
          <ul className="space-y-2">
            {hook.state.messages.map((msg, index) => (
              <li
                key={`${msg.id || index}`}
                className="rounded-2xl border border-white/10 bg-slate-900/80 px-3 py-2 text-sm text-slate-300"
              >
                {msg.title}
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-4 text-sm text-slate-400">
            Aún no hay conversaciones guardadas.
          </div>
        )}
      </div>
    </aside>
  );
}
