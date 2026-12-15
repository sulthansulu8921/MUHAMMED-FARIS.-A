import React from 'react';
import ProjectForm from '@/components/admin/ProjectForm';
import { getProjectsStore } from '@/lib/store';
import { notFound, redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';

export const revalidate = 0;

export default async function EditProjectPage({ params }: { params: { id: string } }) {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  const projects = await getProjectsStore();
  const project = projects.find((p) => p.id === params.id);

  if (!project) {
    notFound();
  }

  return <ProjectForm initialData={project} />;
}
