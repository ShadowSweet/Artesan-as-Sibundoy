import React, { useState, useEffect, useRef } from "react";
import { ChatMessage, Product } from "../types";

interface IntegratedChatProps {
  initialProductContext: Product | null;
  onClearProductContext: () => void;
  favorites: string[];
  onSelectProductById: (id: string) => void;
}

export default function IntegratedChat({
  initialProductContext,
  onClearProductContext,
  favorites,
  onSelectProductById,
}: IntegratedChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize welcomed greeting prompt
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: "welcome",
          sender: "bot",
          content: `¡Bienvenido(a) seas, hermano(a) de la tierra, a nuestro territorio sagrado del Valle de Sibundoy!
          
Soy asesor de la comunidad indígena. Custodiamos con celo espiritual la tradición del tallado a mano en maderas curadas de sauce, y el hermoso arte de mimetizar el cosmos tejiendo mostacillas calibradas una a una sobre tecnologías de impresión 3D biodegradable.

Cuéntame, ¿qué misterio de nuestras máscaras de la paciencia, la alegría o figuras del jaguar místico quisieras que te revele hoy?`,
          timestamp: new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    }
  }, [messages]);

  // Handle auto-scrolling inside the chat container scroll boundaries only (safeguards page viewport scroll position)
  useEffect(() => {
    const container = document.getElementById("chat-messages-container");
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth"
      });
    }
  }, [messages, isLoading]);

  // When initialProductContext changes, append dynamic prompt
  useEffect(() => {
    if (initialProductContext) {
      const p = initialProductContext;
      const autoText = `Hola, me gustaría saber el profundo significado cultural de la obra "${p.name}" tallada o decorada en ${p.material}.`;
      
      const newMsg: ChatMessage = {
        id: "auto-p-" + Date.now(),
        sender: "user",
        content: autoText,
        timestamp: new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" }),
        productId: p.id,
        productName: p.name,
      };

      setMessages((prev) => [...prev, newMsg]);
      triggerBackendResponse([...messages, newMsg], p.id, p.name);
      onClearProductContext();
    }
  }, [initialProductContext]);

  const triggerBackendResponse = async (history: ChatMessage[], productId?: string, productName?: string) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: history.map((m) => ({
            sender: m.sender === "user" ? "user" : "assistant",
            content: m.content,
          })),
          productId,
          productName,
        }),
      });

      if (!response.ok) {
        throw new Error("Chat network response error");
      }

      const data = await response.json();
      setMessages((prev) => [
        ...prev,
        {
          id: "bot-" + Date.now(),
          sender: "bot",
          content: data.response,
          timestamp: new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } catch (err) {
      console.error(err);
      // Fail gracefully with simulated wisdom in case of backend timeouts
      setMessages((prev) => [
        ...prev,
        {
          id: "bot-err-" + Date.now(),
          sender: "bot",
          content: `Hermano(a), se ha presentado un leve retraso en la conexión digital con nuestro asesor. 
          
No te preocupes: recuerda que enviamos nuestras obras de arte de Sibundoy con cobertura nacional e internacional garantizada. Cada máscara de Sauce o jaguar místico de mostacillas en 3D incluye un certificado de autenticidad y apoyo directo a nuestra comunidad. ¿Quisieras preguntarme algo específico sobre los métodos de envío o pago?`,
          timestamp: new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: ChatMessage = {
      id: "usr-" + Date.now(),
      sender: "user",
      content: input,
      timestamp: new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" }),
    };

    const updated = [...messages, userMessage];
    setMessages(updated);
    setInput("");
    triggerBackendResponse(updated);
  };

  const quickQuestions = [
    { text: "¿Qué maderas se usan para las máscaras?", query: "Cuéntame sobre las maderas que seleccionan en Sibundoy, como el Sauce y su proceso de curado." },
    { text: "¿Cómo se tejen las mostacillas en 3D?", query: "¿Cómo fusionan la impresión 3D moderna con las mostacillas checas colocadas una a una?" },
    { text: "¿Qué significa el jaguar espiritual?", query: "¿Qué significado espiritual representa el jaguar en la mitología?" },
    { text: "¿Hacen envíos express a otros países?", query: "¿Cómo funcionan y qué seguridad ofrecen para los envíos de artesanías a nivel nacional e internacional?" },
  ];

  const handleQuickQuery = (query: string) => {
    const userMessage: ChatMessage = {
      id: "usr-" + Date.now(),
      sender: "user",
      content: query,
      timestamp: new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" }),
    };

    const updated = [...messages, userMessage];
    setMessages(updated);
    triggerBackendResponse(updated);
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-2xl border border-stone-150 shadow-xs flex flex-col h-[75vh]" id="integrated-chat-view">
      {/* Top Header */}
      <div className="bg-stone-950 text-stone-100 p-4 border-b border-stone-800 rounded-t-2xl flex items-center justify-between font-sans">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-amber-800 border border-amber-500/30 flex items-center justify-center font-extrabold text-white text-sm">
              A
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-stone-900 rounded-full"></span>
          </div>
          <div>
            <h3 className="text-sm font-sans font-black flex items-center gap-1.5" id="chat-header-title">
              Asesor <span className="text-[10px] bg-amber-500/15 text-amber-400 border border-amber-500/20 py-0.5 px-2 rounded-sm font-mono uppercase">IA</span>
            </h3>
            <p className="text-[10.5px] text-stone-400 font-sans" id="chat-header-subtitle">
              Sintonía con el saber de las comunidades de Sibundoy
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-amber-500 font-mono font-bold uppercase">
          Territorio Sibundoy
        </div>
      </div>

      {/* Info Warning banner */}
      <div className="bg-amber-50 p-2 text-center border-b border-amber-100/50 text-[11px] text-amber-900 font-sans font-bold leading-tight">
        Puedes preguntar por envíos, significado de las máscaras, materiales o comercio justo.
      </div>

      {/* Chat Messages flow */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-50/70" id="chat-messages-container">
        {messages.map((m) => {
          const isUser = m.sender === "user";
          return (
            <div
              key={m.id}
              className={`flex items-start gap-2.5 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              id={`chat-msg-${m.id}`}
            >
              {/* Avatar indicator */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-extrabold text-xs shrink-0 ${
                isUser ? "bg-stone-200 text-stone-800 border border-stone-300" : "bg-amber-800 text-stone-100"
              }`}>
                {isUser ? "U" : "A"}
              </div>

              {/* Message Bubble box */}
              <div className="space-y-1">
                <div className={`p-3.5 rounded-2xl text-xs font-sans leading-relaxed whitespace-pre-wrap ${
                  isUser
                    ? "bg-amber-800 text-stone-50 rounded-tr-none shadow-xs"
                    : "bg-white text-stone-900 border border-stone-150 rounded-tl-none shadow-xs"
                }`}>
                  {m.content}
                </div>
                <div className={`text-[9px] font-mono text-stone-405 ${isUser ? "text-right" : "text-left"}`}>
                  {m.timestamp}
                </div>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-start gap-2.5 mr-auto">
            <div className="w-8 h-8 rounded-full bg-amber-800 text-stone-100 flex items-center justify-center text-xs font-bold">
              A
            </div>
            <div className="bg-white border text-xs font-sans text-stone-600 p-3 rounded-2xl rounded-tl-none flex items-center gap-2 shadow-xs">
              <span className="w-1.5 h-1.5 bg-amber-800 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-amber-800 rounded-full animate-bounce delay-75"></span>
              <span className="w-1.5 h-1.5 bg-amber-800 rounded-full animate-bounce delay-150"></span>
              <span className="italic text-[10px] text-stone-450 ml-1">Consultando información...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick query list */}
      {messages.length < 5 && !isLoading && (
        <div className="p-3 bg-white border-t border-stone-100 font-sans">
          <p className="text-[10px] text-stone-400 uppercase font-mono font-bold mb-2">Preguntas sugeridas:</p>
          <div className="flex flex-wrap gap-1.5">
            {quickQuestions.map((q, idx) => (
              <button
                key={idx}
                id={`qq-btn-${idx}`}
                onClick={() => handleQuickQuery(q.query)}
                className="text-[11px] font-sans font-bold bg-stone-50 hover:bg-stone-100 text-stone-850 py-2 px-3 rounded-lg border border-stone-200 cursor-pointer whitespace-nowrap transition-all"
              >
                {q.text}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Message Input bar */}
      <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-stone-150 flex gap-2 rounded-b-2xl font-sans">
        <input
          type="text"
          id="chat-user-message-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe tu consulta sobre colores, tallas o entregas..."
          className="flex-1 px-4 py-2.5 rounded-lg border border-stone-200 text-stone-850 placeholder:text-stone-400 focus:outline-hidden focus:border-amber-700 text-xs"
          disabled={isLoading}
        />
        <button
          type="submit"
          id="chat-send-btn"
          disabled={!input.trim() || isLoading}
          className="px-4 py-2 bg-amber-800 hover:bg-amber-900 disabled:bg-stone-200 text-white font-bold text-xs uppercase tracking-widest rounded-lg transition-all cursor-pointer shadow-xs flex items-center justify-center shrink-0"
        >
          Enviar
        </button>
      </form>
    </div>
  );
}
