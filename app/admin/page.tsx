import { redirect } from 'next/navigation';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { getAdminSession } from '@/lib/auth';
import { isDatabaseConfigured } from '@/lib/db';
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
  let dbError: string | null = null;

  const initialConfig = await getPortfolioConfig();

  if (dbConfigured) {
    try {
      initialProjects = await getAllProjectsForAdmin();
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
      initialConfig={initialConfig}
      dbConfigured={dbConfigured}
      initialDbError={dbError}
    />
  );
}
