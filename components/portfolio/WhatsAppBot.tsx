'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import type { LeadMessage } from '@/lib/leads';
import type { BotConfig } from '@/lib/settings-types';
import { trackEvent } from '@/lib/track-client';

type BotStep = 'name' | 'phone' | 'projectType' | 'details' | 'timeline' | 'budget' | 'live';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user' | 'admin';
  text: string;
  timestamp: string;
}

interface LeadData {
  name: string;
  phone: string;
  projectType: string;
  details: string;
  timeline: string;
  budget: string;
}

interface WhatsAppBotProps {
  bot: BotConfig;
  logoUrl: string;
}

const STORAGE_TOKEN_KEY = 'portfolio_lead_chat_token';

function formatTime(isoOrNow?: string): string {
  const date = isoOrNow ? new Date(isoOrNow) : new Date();
  return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function buildInitialMessages(welcomeMessage: string): ChatMessage[] {
  return [
    {
      id: 'welcome-1',
      sender: 'bot',
      text: welcomeMessage,
      timestamp: formatTime(),
    },
    {
      id: 'welcome-2',
      sender: 'bot',
      text: 'Para começar, como posso te chamar?',
      timestamp: formatTime(),
    },
  ];
}

function buildWhatsAppMessage(lead: LeadData): string {
  return [
    'Olá Zaqueu! Vim pelo seu portfólio e conversei com o assistente.',
    '',
    `• *Nome:* ${lead.name}`,
    lead.phone && lead.phone !== 'Prefiro conversar por aqui' ? `• *WhatsApp:* ${lead.phone}` : null,
    `• *Tipo de projeto:* ${lead.projectType}`,
    `• *Sobre a ideia:* ${lead.details}`,
    `• *Prazo desejado:* ${lead.timeline}`,
    `• *Faixa de investimento:* ${lead.budget}`,
    '',
    'Podemos conversar sobre os próximos passos?',
  ]
    .filter((line): line is string => line !== null)
    .join('\n');
}

export function WhatsAppBot({ bot, logoUrl }: WhatsAppBotProps) {
  const whatsappNumber = (bot.whatsappNumber || '5589994111573').replace(/\D/g, '');
  const projectTypes =
    bot.projectTypes.length > 0 ? bot.projectTypes : ['Site / Landing Page', 'Sistema Web'];
  const timelines = bot.timelines.length > 0 ? bot.timelines : ['Em até 1 mês', 'Flexível'];
  const budgets = bot.budgets.length > 0 ? bot.budgets : ['A definir juntos'];

  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    buildInitialMessages(bot.welcomeMessage)
  );
  const [liveMessages, setLiveMessages] = useState<LeadMessage[]>([]);
  const [visitorToken, setVisitorToken] = useState<string | null>(null);
  const [step, setStep] = useState<BotStep>('name');
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sendingLive, setSendingLive] = useState(false);
  const [leadSaved, setLeadSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [lead, setLead] = useState<LeadData>({
    name: '',
    phone: '',
    projectType: '',
    details: '',
    timeline: '',
    budget: '',
  });

  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, liveMessages, isTyping, step]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const syncLiveConversation = useCallback(async (token: string) => {
    try {
      const response = await fetch(`/api/leads/messages?token=${encodeURIComponent(token)}`, {
        cache: 'no-store',
      });
      if (!response.ok) {
        if (response.status === 404) {
          localStorage.removeItem(STORAGE_TOKEN_KEY);
          setVisitorToken(null);
        }
        return;
      }
      const data = (await response.json()) as {
        lead?: {
          name: string;
          phone: string | null;
          projectType: string;
          details: string;
          timeline: string;
          budget: string;
        };
        messages?: LeadMessage[];
      };

      if (data.lead) {
        setLead({
          name: data.lead.name,
          phone: data.lead.phone || 'Prefiro conversar por aqui',
          projectType: data.lead.projectType,
          details: data.lead.details,
          timeline: data.lead.timeline,
          budget: data.lead.budget,
        });
      }
      if (Array.isArray(data.messages)) {
        setLiveMessages(data.messages);
      }
      setLeadSaved(true);
      setStep('live');
    } catch {
      // ignora erro temporário de rede
    }
  }, []);

  // Restaurar conversa ativa caso o visitante recarregue ou volte ao site
  useEffect(() => {
    try {
      const savedToken = localStorage.getItem(STORAGE_TOKEN_KEY);
      if (savedToken) {
        setVisitorToken(savedToken);
        void syncLiveConversation(savedToken);
      }
    } catch {
      // ignora se localStorage estiver bloqueado
    }
  }, [syncLiveConversation]);

  // Polling leve enquanto estiver no chat ao vivo e a aba estiver visível
  useEffect(() => {
    if (!visitorToken || step !== 'live') return;
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') {
        void syncLiveConversation(visitorToken);
      }
    }, 4500);

    return () => clearInterval(interval);
  }, [visitorToken, step, syncLiveConversation]);

  const pushBotReply = (botText: string, nextStep: BotStep) => {
    setIsTyping(true);
    timerRef.current = setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}-${Math.random()}`,
          sender: 'bot',
          text: botText,
          timestamp: formatTime(),
        },
      ]);
      setIsTyping(false);
      setStep(nextStep);
    }, 320);
  };

  const persistLeadToServer = async (finalLead: LeadData) => {
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: finalLead.name,
          phone:
            finalLead.phone === 'Prefiro conversar por aqui' ? null : finalLead.phone,
          projectType: finalLead.projectType,
          details: finalLead.details,
          timeline: finalLead.timeline,
          budget: finalLead.budget,
        }),
      });
      if (!response.ok) return;
      const data = (await response.json()) as {
        stored?: boolean;
        visitorToken?: string;
        messages?: LeadMessage[];
      };
      if (data.stored && data.visitorToken) {
        setVisitorToken(data.visitorToken);
        setLeadSaved(true);
        setLiveMessages(data.messages || []);
        try {
          localStorage.setItem(STORAGE_TOKEN_KEY, data.visitorToken);
        } catch {
          // ignora
        }
      }
    } catch {
      // mesmo se falhar rede, o link WhatsApp continua funcionando
    }
  };

  const handleUserAnswer = (rawValue: string) => {
    const value = rawValue.trim();
    if (!value || isTyping) return;

    if (step === 'live') {
      void handleSendLiveMessage(value);
      return;
    }

    setMessages((prev) => [
      ...prev,
      { id: `user-${Date.now()}`, sender: 'user', text: value, timestamp: formatTime() },
    ]);
    setInputValue('');

    if (step === 'name') {
      const firstName = value.split(/\s+/)[0];
      setLead((prev) => ({ ...prev, name: value }));
      pushBotReply(
        `Prazer, ${firstName}! Qual seu WhatsApp (com DDD) caso o Zaqueu precise te retornar depois?`,
        'phone'
      );
      return;
    }

    if (step === 'phone') {
      setLead((prev) => ({ ...prev, phone: value }));
      pushBotReply('Perfeito! Qual tipo de solução você quer construir?', 'projectType');
      return;
    }

    if (step === 'projectType') {
      setLead((prev) => ({ ...prev, projectType: value }));
      pushBotReply(
        'Ótimo! Me conta em poucas palavras qual é a ideia ou objetivo principal do projeto (ou clique para explicar depois):',
        'details'
      );
      return;
    }

    if (step === 'details') {
      setLead((prev) => ({ ...prev, details: value }));
      pushBotReply('Show! Qual prazo você tem em mente para o projeto?', 'timeline');
      return;
    }

    if (step === 'timeline') {
      setLead((prev) => ({ ...prev, timeline: value }));
      pushBotReply('Última pergunta: você já tem uma faixa de investimento estimada?', 'budget');
      return;
    }

    if (step === 'budget') {
      const finalLead: LeadData = { ...lead, budget: value };
      setLead(finalLead);
      void persistLeadToServer(finalLead);
      pushBotReply(
        `Tudo salvo, ${finalLead.name.split(/\s+/)[0]}! Seu briefing já foi enviado para o painel do Zaqueu. Você pode clicar no botão verde para ir direto ao WhatsApp ou continuar conversando por aqui mesmo 👇`,
        'live'
      );
    }
  };

  const handleSendLiveMessage = async (text: string) => {
    if (!visitorToken || !text.trim() || sendingLive) return;
    setSendingLive(true);
    setInputValue('');
    try {
      const response = await fetch('/api/leads/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: visitorToken, content: text }),
      });
      if (response.ok) {
        const data = (await response.json()) as { message?: LeadMessage };
        if (data.message) {
          setLiveMessages((prev) => [...prev, data.message!]);
        }
      }
    } finally {
      setSendingLive(false);
    }
  };

  const handleReset = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    try {
      localStorage.removeItem(STORAGE_TOKEN_KEY);
    } catch {
      // ignora
    }
    setIsTyping(false);
    setCopied(false);
    setInputValue('');
    setVisitorToken(null);
    setLeadSaved(false);
    setLiveMessages([]);
    setLead({ name: '', phone: '', projectType: '', details: '', timeline: '', budget: '' });
    setMessages(buildInitialMessages(bot.welcomeMessage));
    setStep('name');
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const whatsappText = buildWhatsAppMessage(lead);
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappText)}`;

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(whatsappText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const stepIndex: Record<BotStep, number> = {
    name: 1,
    phone: 2,
    projectType: 3,
    details: 4,
    timeline: 5,
    budget: 6,
    live: 6,
  };

  // Pula a primeira mensagem de sistema/resumo duplicada para mostrar apenas mensagens adicionais no chat ao vivo
  const extraLiveMessages = liveMessages.slice(1);

  return (
    <section id="contact" className="section-band section-surface-subtle">
      <div className="container-wide">
        <div className="section-heading">
          <span className="section-pill">
            <i className="ri-whatsapp-line" /> {bot.sectionTag}
          </span>
          <h2>{bot.sectionTitle}</h2>
          <p className="section-lead">{bot.sectionSubtitle}</p>
        </div>

        <div className="contact-grid">
          <div className="contact-sidebar">
            <div className="contact-info-card">
              <div className="contact-info-icon">
                <i className="ri-chat-smile-3-line" />
              </div>
              <h3>Briefing rápido + chat direto ou WhatsApp</h3>
              <p>
                Responda às perguntas do assistente ao lado: seu briefing chega na hora no meu
                painel, você pode continuar conversando aqui mesmo no site ou abrir direto no
                WhatsApp.
              </p>
              <ul className="contact-perks">
                <li>
                  <i className="ri-check-line" /> Retorno médio em até 24h
                </li>
                <li>
                  <i className="ri-check-line" /> Conversa salva — volte quando quiser
                </li>
                <li>
                  <i className="ri-check-line" /> Atendimento direto com o desenvolvedor
                </li>
              </ul>
            </div>

            <div className="contact-direct-card">
              <p>Prefere ir direto para o WhatsApp sem responder perguntas?</p>
              <a
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                  'Olá Zaqueu! Vim pelo seu portfólio e gostaria de conversar sobre um projeto.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp-outline"
                onClick={() => trackEvent('whatsapp_click', 'direct', 'Botão WhatsApp Direto')}
              >
                <i className="ri-whatsapp-fill" />
                <span>Abrir WhatsApp Direto</span>
              </a>
            </div>
          </div>

          <div className="bot-window" id="contact-bot">
            <div className="bot-header">
              <div className="bot-identity">
                <div className="bot-avatar">
                  <BrandLogo
                    size={34}
                    logoUrl={logoUrl}
                    alt={bot.assistantName}
                    tone="dark-stroke"
                  />
                  <span className="bot-online-dot" aria-hidden="true" />
                </div>
                <div>
                  <strong>{bot.assistantName}</strong>
                  <span>
                    {step === 'live'
                      ? leadSaved
                        ? 'Chat ao vivo conectado • Zaqueu pode responder aqui'
                        : 'Resumo pronto • Clique para abrir o WhatsApp'
                      : `Online agora • Etapa ${stepIndex[step]} de 6`}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="bot-reset-btn"
                onClick={handleReset}
                title="Iniciar nova conversa"
                aria-label="Iniciar nova conversa"
              >
                <i className="ri-refresh-line" />
                <span>Reiniciar</span>
              </button>
            </div>
            <div className="bot-progress-track" aria-hidden="true">
              <div
                className="bot-progress-fill"
                style={{ width: `${step === 'live' ? 100 : (stepIndex[step] / 6) * 100}%` }}
              />
            </div>

            <div className="bot-messages" ref={messagesContainerRef} aria-live="polite">
              {messages.map((msg) => (
                <div key={msg.id} className={`chat-bubble-row is-${msg.sender}`}>
                  <div className={`chat-bubble is-${msg.sender}`}>
                    <p>{msg.text}</p>
                    <span className="chat-time">{msg.timestamp}</span>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="chat-bubble-row is-bot">
                  <div className="chat-bubble is-bot typing-bubble" aria-label="Digitando">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              )}

              {step === 'live' && !isTyping && (
                <div className="bot-summary-card">
                  <div className="bot-summary-header">
                    <i className="ri-checkbox-circle-fill" />
                    <strong>
                      {leadSaved
                        ? 'Briefing enviado ao Zaqueu & pronto para WhatsApp'
                        : 'Resumo pronto para o WhatsApp'}
                    </strong>
                  </div>
                  <dl className="bot-summary-list">
                    <div>
                      <dt>Nome</dt>
                      <dd>{lead.name}</dd>
                    </div>
                    {lead.phone && (
                      <div>
                        <dt>WhatsApp</dt>
                        <dd>{lead.phone}</dd>
                      </div>
                    )}
                    <div>
                      <dt>Projeto</dt>
                      <dd>{lead.projectType}</dd>
                    </div>
                    <div>
                      <dt>Detalhes</dt>
                      <dd>{lead.details}</dd>
                    </div>
                    <div>
                      <dt>Prazo</dt>
                      <dd>{lead.timeline}</dd>
                    </div>
                    <div>
                      <dt>Investimento</dt>
                      <dd>{lead.budget}</dd>
                    </div>
                  </dl>

                  <div className="bot-summary-actions">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-whatsapp-primary"
                      onClick={() =>
                        trackEvent('whatsapp_click', 'bot_summary', lead.projectType || 'Bot WhatsApp')
                      }
                    >
                      <i className="ri-whatsapp-fill" />
                      <span>Continuar no WhatsApp</span>
                      <i className="ri-arrow-right-line" />
                    </a>
                    <button
                      type="button"
                      className="btn-copy-summary"
                      onClick={handleCopySummary}
                    >
                      <i className={copied ? 'ri-check-line' : 'ri-file-copy-line'} />
                      <span>{copied ? 'Copiado!' : 'Copiar resumo'}</span>
                    </button>
                  </div>
                </div>
              )}

              {step === 'live' &&
                extraLiveMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`chat-bubble-row ${msg.sender === 'visitor' ? 'is-user' : 'is-bot'}`}
                  >
                    <div
                      className={`chat-bubble ${
                        msg.sender === 'visitor' ? 'is-user' : 'is-admin-reply'
                      }`}
                    >
                      {msg.sender === 'admin' && (
                        <span className="chat-sender-badge">
                          <i className="ri-verified-badge-fill" /> Zaqueu
                        </span>
                      )}
                      <p>{msg.content}</p>
                      <span className="chat-time">{formatTime(msg.createdAt)}</span>
                    </div>
                  </div>
                ))}
            </div>

            <div className="bot-controls">
              {!isTyping && step === 'phone' && (
                <div className="bot-quick-replies">
                  <button
                    type="button"
                    onClick={() => handleUserAnswer('Prefiro conversar por aqui')}
                  >
                    Prefiro conversar por aqui
                  </button>
                </div>
              )}

              {!isTyping && step === 'projectType' && (
                <div className="bot-quick-replies">
                  {projectTypes.map((option) => (
                    <button key={option} type="button" onClick={() => handleUserAnswer(option)}>
                      {option}
                    </button>
                  ))}
                </div>
              )}

              {!isTyping && step === 'details' && (
                <div className="bot-quick-replies">
                  <button
                    type="button"
                    onClick={() =>
                      handleUserAnswer('Prefiro explicar os detalhes direto na conversa')
                    }
                  >
                    Prefiro explicar na conversa
                  </button>
                </div>
              )}

              {!isTyping && step === 'timeline' && (
                <div className="bot-quick-replies">
                  {timelines.map((option) => (
                    <button key={option} type="button" onClick={() => handleUserAnswer(option)}>
                      {option}
                    </button>
                  ))}
                </div>
              )}

              {!isTyping && step === 'budget' && (
                <div className="bot-quick-replies">
                  {budgets.map((option) => (
                    <button key={option} type="button" onClick={() => handleUserAnswer(option)}>
                      {option}
                    </button>
                  ))}
                </div>
              )}

              {step !== 'live' || visitorToken ? (
                <form
                  className="bot-input-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleUserAnswer(inputValue);
                  }}
                >
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    disabled={isTyping || sendingLive}
                    placeholder={
                      step === 'name'
                        ? 'Digite seu nome...'
                        : step === 'phone'
                          ? 'Ex: (89) 99999-9999'
                          : step === 'details'
                            ? 'Descreva brevemente sua ideia...'
                            : step === 'live'
                              ? 'Envie uma mensagem direta para o Zaqueu por aqui...'
                              : 'Digite sua resposta ou escolha uma opção acima...'
                    }
                    aria-label="Sua mensagem"
                  />
                  <button
                    type="submit"
                    disabled={isTyping || sendingLive || !inputValue.trim()}
                    aria-label="Enviar mensagem"
                  >
                    <i className={sendingLive ? 'ri-loader-4-line spin' : 'ri-send-plane-2-fill'} />
                  </button>
                </form>
              ) : (
                <div className="bot-done-footer">
                  <span>Quer ajustar alguma informação?</span>
                  <button type="button" onClick={handleReset}>
                    Iniciar nova conversa
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
