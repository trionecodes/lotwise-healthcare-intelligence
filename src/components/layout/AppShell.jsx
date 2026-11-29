import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { useApp } from '../../context/AppContext';

export function AppShell({ children }) {
  const { toast } = useApp();

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F7F8F7] text-[#111827]">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
          <div className="mx-auto max-w-[1360px] space-y-5">{children}</div>
        </main>
      </div>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg border border-[#D1FAE5] bg-white px-4 py-2.5 text-[13px] font-medium text-[#111827] shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
