import { redirect } from 'next/navigation';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { getAnalyticsSummary } from '@/lib/analytics';
import { getAdminSession } from '@/lib/auth';
import { isDatabaseConfigured } from '@/lib/db';
import { getAllLeadsForAdmin, type LeadRecord } from '@/lib/leads';
import { getAllProjectsForAdmin } from '@/lib/projects';
import { getPortfolioConfig } from '@/lib/settings';
import type { Project } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  const dbConfigured = isDatabaseConfigured();
  let initialProjects: Project[] = [];
  let initialLeads: LeadRecord[] = [];
  let initialUnreadLeads = 0;
  let dbError: string | null = null;

  const [initialConfig, initialAnalytics] = await Promise.all([
    getPortfolioConfig(),
    getAnalyticsSummary(),
  ]);

  if (dbConfigured) {
    try {
      const [projectsData, leadsData] = await Promise.all([
        getAllProjectsForAdmin(),
        getAllLeadsForAdmin(),
      ]);
      initialProjects = projectsData;
      initialLeads = leadsData.leads;
      initialUnreadLeads = leadsData.totalUnread;
    } catch (error) {
      dbError =
        error instanceof Error
          ? error.message
          : 'Não foi possível conectar ao Neon Postgres.';
    }
  }

  return (
    <AdminDashboard
      adminEmail={session.email}
      initialProjects={initialProjects}
      initialLeads={initialLeads}
      initialUnreadLeads={initialUnreadLeads}
      initialConfig={initialConfig}
      initialAnalytics={initialAnalytics}
      dbConfigured={dbConfigured}
      initialDbError={dbError}
    />
  );
}
