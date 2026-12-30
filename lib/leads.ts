import { randomBytes } from 'crypto';
import { getSql, isDatabaseConfigured } from './db';

export type LeadStatus = 'new' | 'contacted' | 'proposal' | 'won' | 'archived';

export interface LeadMessage {
  id: number;
  leadId: string;
  sender: 'visitor' | 'admin' | 'system';
  content: string;
  createdAt: string;
}

export interface LeadRecord {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  projectType: string;
  details: string;
  timeline: string;
  budget: string;
  status: LeadStatus;
  adminNotes: string;
  unreadByAdmin: number;
  lastMessageAt: string;
  createdAt: string;
  updatedAt: string;
  lastMessagePreview?: string;
}

export interface CreateLeadInput {
  name: string;
  phone?: string | null;
  email?: string | null;
  projectType: string;
  details: string;
  timeline: string;
  budget: string;
}

interface LeadRow {
  id: string;
  visitor_token?: string;
  name: string;
  phone: string | null;
  email: string | null;
  project_type: string;
  details: string;
  timeline: string;
  budget: string;
  status: string;
  admin_notes: string;
  unread_by_admin: number;
  last_message_at: string | Date;
  created_at: string | Date;
  updated_at: string | Date;
  last_message_preview?: string | null;
}

interface MessageRow {
  id: number | string;
  lead_id: string;
  sender: string;
  content: string;
  created_at: string | Date;
}

const VALID_STATUSES = new Set<LeadStatus>(['new', 'contacted', 'proposal', 'won', 'archived']);
let leadsInitPromise: Promise<void> | null = null;

function mapLeadRow(row: LeadRow): LeadRecord {
  const status = VALID_STATUSES.has(row.status as LeadStatus)
    ? (row.status as LeadStatus)
    : 'new';
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    projectType: row.project_type,
    details: row.details,
    timeline: row.timeline,
    budget: row.budget,
    status,
    adminNotes: row.admin_notes || '',
    unreadByAdmin: Number(row.unread_by_admin ?? 0),
    lastMessageAt: new Date(row.last_message_at).toISOString(),
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
    lastMessagePreview: row.last_message_preview ?? undefined,
  };
}

function mapMessageRow(row: MessageRow): LeadMessage {
  const sender: LeadMessage['sender'] =
    row.sender === 'admin' || row.sender === 'system' ? row.sender : 'visitor';
  return {
    id: Number(row.id),
    leadId: row.lead_id,
    sender,
    content: row.content,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function ensureLeadsTables(): Promise<void> {
  if (!isDatabaseConfigured()) return;

  if (!leadsInitPromise) {
    const sql = getSql();
    leadsInitPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS leads (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          visitor_token TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL,
          phone TEXT,
          email TEXT,
          project_type TEXT NOT NULL,
          details TEXT NOT NULL,
          timeline TEXT NOT NULL,
          budget TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'new',
          admin_notes TEXT NOT NULL DEFAULT '',
          unread_by_admin INTEGER NOT NULL DEFAULT 1,
          last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS lead_messages (
          id BIGSERIAL PRIMARY KEY,
          lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
          sender TEXT NOT NULL,
          content TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_leads_last_message
        ON leads (last_message_at DESC)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_lead_messages_lead_created
        ON lead_messages (lead_id, created_at ASC)
      `;
    })().catch((err) => {
      leadsInitPromise = null;
      throw err;
    });
  }

  await leadsInitPromise;
}

export async function createLeadFromBot(input: CreateLeadInput): Promise<{
  lead: LeadRecord;
  visitorToken: string;
  messages: LeadMessage[];
}> {
  await ensureLeadsTables();
  const sql = getSql();

  const name = input.name.trim().slice(0, 120);
  const phone = input.phone?.trim().slice(0, 40) || null;
  const email = input.email?.trim().slice(0, 120) || null;
  const projectType = input.projectType.trim().slice(0, 140);
  const details = input.details.trim().slice(0, 1500);
  const timeline = input.timeline.trim().slice(0, 120);
  const budget = input.budget.trim().slice(0, 120);

  if (!name || !projectType || !details) {
    throw new Error('Dados obrigatórios do briefing ausentes.');
  }

  const visitorToken = randomBytes(32).toString('hex');

  const leadRows = (await sql`
    INSERT INTO leads (
      visitor_token,
      name,
      phone,
      email,
      project_type,
      details,
      timeline,
      budget,
      status,
      unread_by_admin
    ) VALUES (
      ${visitorToken},
      ${name},
      ${phone},
      ${email},
      ${projectType},
      ${details},
      ${timeline},
      ${budget},
      'new',
      1
    )
    RETURNING *
  `) as LeadRow[];

  const lead = mapLeadRow(leadRows[0]);

  const summaryMessage = [
    `Novo briefing enviado pelo assistente:`,
    `• Projeto: ${projectType}`,
    `• Detalhes: ${details}`,
    `• Prazo: ${timeline}`,
    `• Investimento: ${budget}`,
    phone ? `• WhatsApp: ${phone}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const msgRows = (await sql`
    INSERT INTO lead_messages (lead_id, sender, content)
    VALUES (${lead.id}, 'visitor', ${summaryMessage})
    RETURNING *
  `) as MessageRow[];

  return {
    lead,
    visitorToken,
    messages: msgRows.map(mapMessageRow),
  };
}

export async function getConversationByVisitorToken(token: string): Promise<{
  lead: {
    id: string;
    name: string;
    phone: string | null;
    projectType: string;
    details: string;
    timeline: string;
    budget: string;
  };
  messages: LeadMessage[];
} | null> {
  if (!token || token.length < 32) return null;
  await ensureLeadsTables();
  const sql = getSql();

  const leadRows = (await sql`
    SELECT id, name, phone, project_type, details, timeline, budget
    FROM leads
    WHERE visitor_token = ${token}
    LIMIT 1
  `) as Array<{
    id: string;
    name: string;
    phone: string | null;
    project_type: string;
    details: string;
    timeline: string;
    budget: string;
  }>;

  const row = leadRows[0];
  if (!row) return null;

  const msgRows = (await sql`
    SELECT id, lead_id, sender, content, created_at
    FROM lead_messages
    WHERE lead_id = ${row.id}
    ORDER BY created_at ASC, id ASC
  `) as MessageRow[];

  return {
    lead: {
      id: row.id,
      name: row.name,
      phone: row.phone,
      projectType: row.project_type,
      details: row.details,
      timeline: row.timeline,
      budget: row.budget,
    },
    messages: msgRows.map(mapMessageRow),
  };
}

export async function addVisitorMessageByToken(
  token: string,
  content: string
): Promise<LeadMessage | null> {
  const trimmed = content.trim().slice(0, 1500);
  if (!token || token.length < 32 || !trimmed) return null;

  await ensureLeadsTables();
  const sql = getSql();

  const leadRows = (await sql`
    UPDATE leads
    SET
      unread_by_admin = unread_by_admin + 1,
      last_message_at = NOW(),
      updated_at = NOW()
    WHERE visitor_token = ${token}
    RETURNING id
  `) as Array<{ id: string }>;

  const leadId = leadRows[0]?.id;
  if (!leadId) return null;

  const msgRows = (await sql`
    INSERT INTO lead_messages (lead_id, sender, content)
    VALUES (${leadId}, 'visitor', ${trimmed})
    RETURNING *
  `) as MessageRow[];

  return msgRows[0] ? mapMessageRow(msgRows[0]) : null;
}

export async function getAllLeadsForAdmin(): Promise<{
  leads: LeadRecord[];
  totalUnread: number;
}> {
  if (!isDatabaseConfigured()) {
    return { leads: [], totalUnread: 0 };
  }

  await ensureLeadsTables();
  const sql = getSql();

  const rows = (await sql`
    SELECT
      l.*,
      (
        SELECT m.content
        FROM lead_messages m
        WHERE m.lead_id = l.id
        ORDER BY m.created_at DESC, m.id DESC
        LIMIT 1
      ) AS last_message_preview
    FROM leads l
    ORDER BY l.last_message_at DESC
    LIMIT 200
  `) as LeadRow[];

  const leads = rows.map(mapLeadRow);
  const totalUnread = leads.reduce((sum, item) => sum + (item.unreadByAdmin > 0 ? 1 : 0), 0);
  return { leads, totalUnread };
}

export async function getLeadDetailForAdmin(leadId: string): Promise<{
  lead: LeadRecord;
  messages: LeadMessage[];
} | null> {
  await ensureLeadsTables();
  const sql = getSql();

  const leadRows = (await sql`
    UPDATE leads
    SET unread_by_admin = 0
    WHERE id = ${leadId}
    RETURNING *
  `) as LeadRow[];

  if (!leadRows[0]) return null;

  const msgRows = (await sql`
    SELECT id, lead_id, sender, content, created_at
    FROM lead_messages
    WHERE lead_id = ${leadId}
    ORDER BY created_at ASC, id ASC
  `) as MessageRow[];

  return {
    lead: mapLeadRow(leadRows[0]),
    messages: msgRows.map(mapMessageRow),
  };
}

export async function addAdminReply(leadId: string, content: string): Promise<{
  message: LeadMessage;
  lead: LeadRecord;
} | null> {
  const trimmed = content.trim().slice(0, 2000);
  if (!trimmed) return null;

  await ensureLeadsTables();
  const sql = getSql();

  const leadRows = (await sql`
    UPDATE leads
    SET
      status = CASE WHEN status = 'new' THEN 'contacted' ELSE status END,
      unread_by_admin = 0,
      last_message_at = NOW(),
      updated_at = NOW()
    WHERE id = ${leadId}
    RETURNING *
  `) as LeadRow[];

  if (!leadRows[0]) return null;

  const msgRows = (await sql`
    INSERT INTO lead_messages (lead_id, sender, content)
    VALUES (${leadId}, 'admin', ${trimmed})
    RETURNING *
  `) as MessageRow[];

  return {
    message: mapMessageRow(msgRows[0]),
    lead: mapLeadRow(leadRows[0]),
  };
}

export async function updateLeadForAdmin(
  leadId: string,
  patch: { status?: LeadStatus; adminNotes?: string }
): Promise<LeadRecord | null> {
  await ensureLeadsTables();
  const sql = getSql();

  const existing = (await sql`SELECT * FROM leads WHERE id = ${leadId} LIMIT 1`) as LeadRow[];
  if (!existing[0]) return null;

  const nextStatus =
    patch.status && VALID_STATUSES.has(patch.status) ? patch.status : existing[0].status;
  const nextNotes =
    patch.adminNotes !== undefined ? patch.adminNotes.slice(0, 4000) : existing[0].admin_notes;

  const updated = (await sql`
    UPDATE leads
    SET
      status = ${nextStatus},
      admin_notes = ${nextNotes},
      updated_at = NOW()
    WHERE id = ${leadId}
    RETURNING *
  `) as LeadRow[];

  return updated[0] ? mapLeadRow(updated[0]) : null;
}

export async function deleteLeadForAdmin(leadId: string): Promise<boolean> {
  await ensureLeadsTables();
  const sql = getSql();
  const rows = (await sql`DELETE FROM leads WHERE id = ${leadId} RETURNING id`) as Array<{
    id: string;
  }>;
  return rows.length > 0;
}
