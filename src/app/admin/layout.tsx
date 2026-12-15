import React from 'react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import { getAdminSession } from '@/lib/auth';

export const revalidate = 0;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col lg:flex-row">
      {session && <AdminSidebar userEmail={session.email} />}

      <div className="flex-1 overflow-x-hidden flex flex-col min-w-0">
        {children}
      </div>
    </div>
  );
}
