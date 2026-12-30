'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pagination } from '@/components/ui/Pagination';
import type { LeadMessage, LeadRecord, LeadStatus } from '@/lib/leads';

const LEADS_PAGE_SIZE = 8;

interface LeadsInboxProps {
  initialLeads: LeadRecord[];
  onUnreadCountChange?: (count: number) => void;
}

const STATUS_OPTIONS: Array<{ value: LeadStatus; label: string }> = [
  { value: 'new', label: 'Novo' },
  { value: 'contacted', label: 'Em conversa' },
  { value: 'proposal', label: 'Proposta enviada' },
  { value: 'won', label: 'Fechado' },
  { value: 'archived', label: 'Arquivado' },
];

const QUICK_REPLIES = [
  'Olá! Recebi seu briefing aqui no portfólio. Podemos conversar agora?',
  'Adorei a ideia do projeto! Posso te enviar uma estimativa de prazo e valor hoje.',
  'Se preferir, pode me mandar mais detalhes ou referências por aqui mesmo ou no WhatsApp!',
];

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function cleanPhoneToWhatsApp(phone: string | null): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10) return null;
  return digits.startsWith('55') ? digits : `55${digits}`;
}

export function LeadsInbox({ initialLeads, onUnreadCountChange }: LeadsInboxProps) {
  const [leads, setLeads] = useState<LeadRecord[]>(initialLeads);
  const [selectedId, setSelectedId] = useState<string | null>(initialLeads[0]?.id ?? null);
  const [messages, setMessages] = useState<LeadMessage[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | LeadStatus>('all');
  const [page, setPage] = useState(1);
  const threadRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  const selectedLead = useMemo(
    () => leads.find((l) => l.id === selectedId) ?? null,
    [leads, selectedId]
  );

  const refreshLeads = useCallback(async () => {
    setLoadingList(true);
    try {
      const response = await fetch('/api/admin/leads', { cache: 'no-store' });
      if (!response.ok) return;
      const data = (await response.json()) as { leads?: LeadRecord[]; totalUnread?: number };
      if (Array.isArray(data.leads)) {
        setLeads(data.leads);
        onUnreadCountChange?.(data.totalUnread ?? 0);
      }
    } finally {
      setLoadingList(false);
    }
  }, [onUnreadCountChange]);

  const loadLeadDetail = useCallback(
    async (leadId: string, silent = false) => {
      if (!silent) setLoadingMessages(true);
      try {
        const response = await fetch(`/api/admin/leads/${leadId}`, { cache: 'no-store' });
        if (!response.ok) return;
        const data = (await response.json()) as { lead?: LeadRecord; messages?: LeadMessage[] };
        if (data.messages) setMessages(data.messages);
        if (data.lead) {
          setLeads((prev) => {
            const next = prev.map((item) =>
              item.id === data.lead!.id ? { ...item, ...data.lead!, unreadByAdmin: 0 } : item
            );
            const unread = next.filter((i) => i.unreadByAdmin > 0).length;
            onUnreadCountChange?.(unread);
            return next;
          });
          if (!silent) {
            setNotesDraft(data.lead.adminNotes || '');
          }
        }
      } finally {
        if (!silent) setLoadingMessages(false);
      }
    },
    [onUnreadCountChange]
  );

  useEffect(() => {
    if (selectedId) {
      void loadLeadDetail(selectedId);
    } else {
      setMessages([]);
      setNotesDraft('');
    }
  }, [selectedId, loadLeadDetail]);

  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  // Atualização automática leve a cada 6s enquanto a aba estiver visível
  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      void refreshLeads();
      if (selectedId) {
        void loadLeadDetail(selectedId, true);
      }
    }, 6000);
    return () => clearInterval(interval);
  }, [refreshLeads, loadLeadDetail, selectedId]);

  const handleSendReply = async (textOverride?: string) => {
    if (!selectedId) return;
    const content = (textOverride ?? replyText).trim();
    if (!content || sendingReply) return;

    setSendingReply(true);
    try {
      const response = await fetch(`/api/admin/leads/${selectedId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      if (!response.ok) return;
      const data = (await response.json()) as { message?: LeadMessage; lead?: LeadRecord };
      if (data.message) {
        setMessages((prev) => [...prev, data.message!]);
        setReplyText('');
      }
      if (data.lead) {
        setLeads((prev) =>
          prev.map((item) =>
            item.id === data.lead!.id
              ? { ...data.lead!, lastMessagePreview: content }
              : item
          )
        );
      }
    } finally {
      setSendingReply(false);
    }
  };

  const handleStatusChange = async (status: LeadStatus) => {
    if (!selectedId) return;
    const response = await fetch(`/api/admin/leads/${selectedId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) return;
    const data = (await response.json()) as { lead?: LeadRecord };
    if (data.lead) {
      setLeads((prev) =>
        prev.map((item) => (item.id === data.lead!.id ? { ...item, status: data.lead!.status } : item))
      );
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedId) return;
    setSavingNotes(true);
    try {
      const response = await fetch(`/api/admin/leads/${selectedId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminNotes: notesDraft }),
      });
      if (!response.ok) return;
      const data = (await response.json()) as { lead?: LeadRecord };
      if (data.lead) {
        setLeads((prev) =>
          prev.map((item) =>
            item.id === data.lead!.id ? { ...item, adminNotes: data.lead!.adminNotes } : item
          )
        );
      }
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDeleteLead = async () => {
    if (!selectedLead) return;
    if (!window.confirm(`Excluir o lead de "${selectedLead.name}" e toda a conversa?`)) return;
    const response = await fetch(`/api/admin/leads/${selectedLead.id}`, { method: 'DELETE' });
    if (!response.ok) return;
    const remaining = leads.filter((l) => l.id !== selectedLead.id);
    setLeads(remaining);
    setSelectedId(remaining[0]?.id ?? null);
    onUnreadCountChange?.(remaining.filter((i) => i.unreadByAdmin > 0).length);
  };

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.phone || '').toLowerCase().includes(q) ||
        item.projectType.toLowerCase().includes(q) ||
        item.details.toLowerCase().includes(q)
      );
    });
  }, [leads, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredLeads.length / LEADS_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedLeads = filteredLeads.slice(
    (safePage - 1) * LEADS_PAGE_SIZE,
    safePage * LEADS_PAGE_SIZE
  );

  const clientWhatsApp = selectedLead ? cleanPhoneToWhatsApp(selectedLead.phone) : null;
  const clientWhatsAppLink =
    clientWhatsApp && selectedLead
      ? `https://wa.me/${clientWhatsApp}?text=${encodeURIComponent(
          `Olá ${selectedLead.name.split(/\s+/)[0]}! Aqui é o Zaqueu, recebi seu briefing sobre "${selectedLead.projectType}" no meu portfólio. Podemos conversar?`
        )}`
      : null;

  return (
    <div className="leads-inbox">
      <div className="leads-list-col">
        <div className="leads-list-head">
          <div className="admin-search">
            <i className="ri-search-line" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar lead, WhatsApp ou projeto..."
            />
          </div>
          <button
            type="button"
            className="admin-icon-btn"
            title="Atualizar leads"
            onClick={() => void refreshLeads()}
            disabled={loadingList}
          >
            <i className={loadingList ? 'ri-loader-4-line spin' : 'ri-refresh-line'} />
          </button>
        </div>

        <div className="leads-status-filters">
          <button
            type="button"
            className={statusFilter === 'all' ? 'active' : ''}
            onClick={() => setStatusFilter('all')}
          >
            Todos ({leads.length})
          </button>
          {STATUS_OPTIONS.map((st) => (
            <button
              key={st.value}
              type="button"
              className={statusFilter === st.value ? 'active' : ''}
              onClick={() => setStatusFilter(st.value)}
            >
              {st.label}
            </button>
          ))}
        </div>

        <div className="leads-list-scroll">
          {filteredLeads.length === 0 ? (
            <div className="leads-empty-list">
              <i className="ri-chat-3-line" />
              <p>
                {leads.length === 0
                  ? 'Nenhum lead recebido ainda. Assim que alguém preencher o bot do portfólio, o contato e o chat aparecem aqui.'
                  : 'Nenhum lead encontrado para esse filtro.'}
              </p>
            </div>
          ) : (
            paginatedLeads.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`lead-list-card ${selectedId === item.id ? 'is-selected' : ''} ${
                  item.unreadByAdmin > 0 ? 'is-unread' : ''
                }`}
                onClick={() => setSelectedId(item.id)}
              >
                <div className="lead-list-top">
                  <strong>{item.name}</strong>
                  <span className="lead-list-time">{formatDateTime(item.lastMessageAt)}</span>
                </div>
                <div className="lead-list-meta">
                  <span className={`lead-status-pill is-${item.status}`}>
                    {STATUS_OPTIONS.find((s) => s.value === item.status)?.label || item.status}
                  </span>
                  {item.unreadByAdmin > 0 && (
                    <span className="lead-unread-dot">{item.unreadByAdmin} nova(s)</span>
                  )}
                </div>
                <p className="lead-list-project">{item.projectType}</p>
                <span className="lead-list-budget">
                  {item.budget} {item.phone ? `• ${item.phone}` : ''}
                </span>
              </button>
            ))
          )}
        </div>

        <div className="leads-list-pagination">
          <Pagination
            currentPage={safePage}
            totalItems={filteredLeads.length}
            pageSize={LEADS_PAGE_SIZE}
            onPageChange={setPage}
            compact
          />
        </div>
      </div>

      <div className="leads-chat-col">
        {!selectedLead ? (
          <div className="leads-empty-chat">
            <i className="ri-question-answer-line" />
            <h3>Selecione um lead para conversar</h3>
            <p>
              Você pode responder diretamente dentro do chat do portfólio ou chamar o cliente no
              WhatsApp em 1 clique.
            </p>
          </div>
        ) : (
          <>
            <div className="leads-chat-header">
              <div>
                <div className="leads-chat-title-row">
                  <h2>{selectedLead.name}</h2>
                  <select
                    className="leads-status-select"
                    value={selectedLead.status}
                    onChange={(e) => void handleStatusChange(e.target.value as LeadStatus)}
                    aria-label="Status do lead"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="leads-chat-facts">
                  <span>
                    <i className="ri-briefcase-line" /> {selectedLead.projectType}
                  </span>
                  <span>
                    <i className="ri-time-line" /> {selectedLead.timeline}
                  </span>
                  <span>
                    <i className="ri-money-dollar-circle-line" /> {selectedLead.budget}
                  </span>
                  {selectedLead.phone && (
                    <span>
                      <i className="ri-whatsapp-line" /> {selectedLead.phone}
                    </span>
                  )}
                </div>
              </div>

              <div className="leads-chat-header-actions">
                {clientWhatsAppLink && (
                  <a
                    href={clientWhatsAppLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-whatsapp-primary small"
                  >
                    <i className="ri-whatsapp-fill" />
                    <span>Chamar no WhatsApp</span>
                  </a>
                )}
                <button
                  type="button"
                  className="admin-btn-danger small"
                  onClick={() => void handleDeleteLead()}
                  title="Excluir lead"
                >
                  <i className="ri-delete-bin-line" />
                </button>
              </div>
            </div>

            <div className="leads-thread" ref={threadRef}>
              {loadingMessages ? (
                <div className="leads-empty-list">
                  <i className="ri-loader-4-line spin" />
                  <p>Carregando conversa...</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`lead-msg-row ${msg.sender === 'admin' ? 'is-admin' : 'is-visitor'}`}
                  >
                    <div className={`lead-msg-bubble is-${msg.sender}`}>
                      <span className="lead-msg-author">
                        {msg.sender === 'admin' ? 'Você (Admin)' : selectedLead.name}
                      </span>
                      <p>{msg.content}</p>
                      <span className="lead-msg-time">{formatDateTime(msg.createdAt)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="leads-reply-area">
              <div className="leads-quick-replies">
                {QUICK_REPLIES.map((qr) => (
                  <button
                    key={qr}
                    type="button"
                    onClick={() => void handleSendReply(qr)}
                    disabled={sendingReply}
                  >
                    {qr}
                  </button>
                ))}
              </div>

              <form
                className="leads-reply-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSendReply();
                }}
              >
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Responder para ${selectedLead.name} no chat do portfólio...`}
                  disabled={sendingReply}
                />
                <button
                  type="submit"
                  className="admin-btn-primary"
                  disabled={sendingReply || !replyText.trim()}
                >
                  <i className={sendingReply ? 'ri-loader-4-line spin' : 'ri-send-plane-2-fill'} />
                  <span>Enviar</span>
                </button>
              </form>
            </div>

            <div className="leads-notes-bar">
              <div className="leads-notes-head">
                <label htmlFor="lead-notes">
                  <i className="ri-sticky-note-line" /> Anotações privadas (só você vê)
                </label>
                <button
                  type="button"
                  className="admin-btn-secondary small"
                  disabled={savingNotes || notesDraft === selectedLead.adminNotes}
                  onClick={() => void handleSaveNotes()}
                >
                  {savingNotes ? 'Salvando...' : 'Salvar nota'}
                </button>
              </div>
              <textarea
                id="lead-notes"
                rows={2}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Ex: Orçamento enviado em R$ 4.500, retorno combinado para sexta-feira..."
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
