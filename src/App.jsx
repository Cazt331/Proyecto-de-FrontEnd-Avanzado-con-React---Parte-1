import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Bot, SendHorizontal, Sparkles } from "lucide-react";
import { useGlobal } from "./context/global-context";
import useOllamaHook from "./api/useOllamaHook";

const messageSchema = z.object({
  text: z
    .string()
    .min(3, "El mensaje debe tener al menos 3 caracteres")
    .max(200, "El mensaje es demasiado largo"),
});

export default function App() {
  const hook = useGlobal();
  const ollamaHook = useOllamaHook();
  const [messages, setMessages] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(messageSchema),
    defaultValues: { text: "" },
  });

  const onSubmit = (data) => {
    setMessages((prev) => [...prev, { text: data.text, sender: "user" }]);
    reset();
    ollamaHook.handleSubmit(data.text);
  };

  useEffect(() => {
    if (!ollamaHook.response) return;

    setMessages((prevMessages) => {
      const updatedMessages = [...prevMessages];
      const lastBotIndex = [...updatedMessages]
        .reverse()
        .findIndex((msg) => msg.sender === "bot");

      if (lastBotIndex !== -1) {
        const realIndex = updatedMessages.length - 1 - lastBotIndex;
        updatedMessages[realIndex] = {
          ...updatedMessages[realIndex],
          text: ollamaHook.response,
        };
      } else {
        updatedMessages.push({ text: ollamaHook.response, sender: "bot" });
      }

      return updatedMessages;
    });
  }, [ollamaHook.response]);

  useEffect(() => {
    if (!messages.length) return;
    const event = { type: "@current_chat", payload: messages };
    hook.dispatch(event);
  }, [messages]);

  return (
    <div className="flex h-screen flex-col bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.18),_transparent_28%),linear-gradient(135deg,_#020617,_#111827)] text-slate-100">
      <header className="border-b border-white/10 bg-slate-900/80 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-500/15 text-cyan-300">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold">DevfSeek Assistant</p>
            <p className="text-xs text-slate-400">
              Respuestas en tiempo real con IA
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-4">
        {messages.length === 0 ? (
          <div className="mx-auto flex h-full max-w-3xl flex-col items-center justify-center rounded-3xl border border-white/10 bg-slate-900/70 p-8 text-center shadow-2xl">
            <div className="mb-4 rounded-full bg-cyan-500/15 p-3 text-cyan-300">
              <Sparkles className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-semibold">
              Tu asistente listo para empezar
            </h2>
            <p className="mt-2 max-w-md text-sm text-slate-400">
              Escribe una pregunta y observa cómo la conversación se mantiene
              organizada en tiempo real.
            </p>
          </div>
        ) : (
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
            {messages.map((msg, index) => (
              <div
                key={`${msg.sender}-${index}`}
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
                  msg.sender === "user"
                    ? "self-end bg-cyan-600 text-white"
                    : "self-start bg-slate-800/90 text-slate-100"
                }`}
              >
                {msg.text}
                {ollamaHook.loading &&
                  msg.sender === "bot" &&
                  index === messages.length - 1 && (
                    <span className="ml-2 animate-pulse">...</span>
                  )}
              </div>
            ))}
          </div>
        )}
      </main>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="border-t border-white/10 bg-slate-900/90 p-4"
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-2">
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Escribe un mensaje..."
                autoComplete="off"
                aria-invalid={errors.text ? "true" : "false"}
                className="w-full rounded-2xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-slate-100 outline-none ring-0 transition focus:border-cyan-400"
                {...register("text")}
              />
              <p
                className={`mt-2 text-xs ${errors.text ? "text-red-400" : "text-slate-500"}`}
              >
                {errors.text
                  ? errors.text.message
                  : "Presiona Enter para enviar tu mensaje."}
              </p>
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-600 transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <SendHorizontal size={18} />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
