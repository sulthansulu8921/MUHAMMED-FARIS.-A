import React from 'react';
import ProjectForm from '@/components/admin/ProjectForm';
import { getAdminSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const revalidate = 0;

export default async function NewProjectPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  return <ProjectForm />;
}
