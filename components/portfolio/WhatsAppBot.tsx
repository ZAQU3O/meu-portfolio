'use client';

import { useEffect, useRef, useState } from 'react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import type { BotConfig } from '@/lib/settings-types';
import { trackEvent } from '@/lib/track-client';

type BotStep = 'name' | 'projectType' | 'details' | 'timeline' | 'budget' | 'done';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: string;
}

interface LeadData {
  name: string;
  projectType: string;
  details: string;
  timeline: string;
  budget: string;
}

interface WhatsAppBotProps {
  bot: BotConfig;
  logoUrl: string;
}

function getNowTime(): string {
  return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function buildInitialMessages(welcomeMessage: string): ChatMessage[] {
  return [
    {
      id: 'welcome-1',
      sender: 'bot',
      text: welcomeMessage,
      timestamp: getNowTime(),
    },
    {
      id: 'welcome-2',
      sender: 'bot',
      text: 'Para começar, como posso te chamar?',
      timestamp: getNowTime(),
    },
  ];
}

function buildWhatsAppMessage(lead: LeadData): string {
  return [
    'Olá Zaqueu! Vim pelo seu portfólio e conversei com o assistente.',
    '',
    `• *Nome:* ${lead.name}`,
    `• *Tipo de projeto:* ${lead.projectType}`,
    `• *Sobre a ideia:* ${lead.details}`,
    `• *Prazo desejado:* ${lead.timeline}`,
    `• *Faixa de investimento:* ${lead.budget}`,
    '',
    'Podemos conversar sobre os próximos passos?',
  ].join('\n');
}

export function WhatsAppBot({ bot, logoUrl }: WhatsAppBotProps) {
  const whatsappNumber = (bot.whatsappNumber || '5589994111573').replace(/\D/g, '');
  const projectTypes = bot.projectTypes.length > 0 ? bot.projectTypes : ['Site / Landing Page', 'Sistema Web'];
  const timelines = bot.timelines.length > 0 ? bot.timelines : ['Em até 1 mês', 'Flexível'];
  const budgets = bot.budgets.length > 0 ? bot.budgets : ['A definir juntos'];

  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    buildInitialMessages(bot.welcomeMessage)
  );
  const [step, setStep] = useState<BotStep>('name');
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copied, setCopied] = useState(false);
  const [lead, setLead] = useState<LeadData>({
    name: '',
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
  }, [messages, isTyping, step]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const pushBotReply = (botText: string, nextStep: BotStep) => {
    setIsTyping(true);
    timerRef.current = setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}-${Math.random()}`,
          sender: 'bot',
          text: botText,
          timestamp: getNowTime(),
        },
      ]);
      setIsTyping(false);
      setStep(nextStep);
    }, 340);
  };

  const handleUserAnswer = (rawValue: string) => {
    const value = rawValue.trim();
    if (!value || isTyping || step === 'done') return;

    setMessages((prev) => [
      ...prev,
      { id: `user-${Date.now()}`, sender: 'user', text: value, timestamp: getNowTime() },
    ]);
    setInputValue('');

    if (step === 'name') {
      const firstName = value.split(/\s+/)[0];
      setLead((prev) => ({ ...prev, name: value }));
      pushBotReply(`Prazer, ${firstName}! Qual tipo de solução você quer construir?`, 'projectType');
      return;
    }

    if (step === 'projectType') {
      setLead((prev) => ({ ...prev, projectType: value }));
      pushBotReply(
        'Ótimo! Me conta em poucas palavras qual é a ideia ou objetivo principal do projeto (ou clique para explicar direto no WhatsApp):',
        'details'
      );
      return;
    }

    if (step === 'details') {
      setLead((prev) => ({ ...prev, details: value }));
      pushBotReply('Perfeito! Qual prazo você tem em mente para o projeto?', 'timeline');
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
      pushBotReply(
        `Tudo pronto, ${finalLead.name.split(/\s+/)[0]}! Montei o resumo abaixo. É só clicar no botão verde para continuar direto no WhatsApp 👇`,
        'done'
      );
    }
  };

  const handleReset = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsTyping(false);
    setCopied(false);
    setInputValue('');
    setLead({ name: '', projectType: '', details: '', timeline: '', budget: '' });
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
    projectType: 2,
    details: 3,
    timeline: 4,
    budget: 5,
    done: 5,
  };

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
              <h3>Briefing rápido, zero burocracia</h3>
              <p>
                Converse com o assistente ao lado em menos de 1 minuto e já chegue no WhatsApp com
                todas as informações do seu projeto organizadas.
              </p>
              <ul className="contact-perks">
                <li>
                  <i className="ri-check-line" /> Retorno médio em até 24h
                </li>
                <li>
                  <i className="ri-check-line" /> Proposta personalizada com prazo claro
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
                    {step === 'done'
                      ? 'Resumo pronto • Clique para abrir o WhatsApp'
                      : `Online agora • Etapa ${stepIndex[step]} de 5`}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="bot-reset-btn"
                onClick={handleReset}
                title="Reiniciar conversa"
                aria-label="Reiniciar conversa"
              >
                <i className="ri-refresh-line" />
                <span>Reiniciar</span>
              </button>
            </div>
            <div className="bot-progress-track" aria-hidden="true">
              <div
                className="bot-progress-fill"
                style={{ width: `${step === 'done' ? 100 : (stepIndex[step] / 5) * 100}%` }}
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

              {step === 'done' && !isTyping && (
                <div className="bot-summary-card">
                  <div className="bot-summary-header">
                    <i className="ri-file-list-3-line" />
                    <strong>Resumo pronto para o WhatsApp</strong>
                  </div>
                  <dl className="bot-summary-list">
                    <div>
                      <dt>Nome</dt>
                      <dd>{lead.name}</dd>
                    </div>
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
                      <span>{copied ? 'Resumo copiado!' : 'Copiar resumo'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="bot-controls">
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
                    onClick={() => handleUserAnswer('Prefiro explicar os detalhes direto no WhatsApp')}
                  >
                    Prefiro explicar direto no WhatsApp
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

              {step !== 'done' ? (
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
                    disabled={isTyping}
                    placeholder={
                      step === 'name'
                        ? 'Digite seu nome...'
                        : step === 'details'
                          ? 'Descreva brevemente sua ideia...'
                          : 'Digite sua resposta ou escolha uma opção acima...'
                    }
                    aria-label="Sua resposta para o assistente"
                  />
                  <button
                    type="submit"
                    disabled={isTyping || !inputValue.trim()}
                    aria-label="Enviar resposta"
                  >
                    <i className="ri-send-plane-2-fill" />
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
