'use client';

import React from 'react';
import { Header } from '../../components/Header';
import { AdminScreen } from '../../components/AdminScreen';
import { getContent } from '../../content';

export default function AdminPage() {
  const content = getContent('en');

  return (
    <div className="min-h-screen flex flex-col bg-[#0B4A46] text-[#F5F1E7]">
      <Header isAdminPage={true} />

      <main className="flex-1 flex flex-col justify-center py-8">
        <AdminScreen content={content} />
      </main>

      <footer className="py-6 px-6 border-t border-[#15635E] text-center text-xs text-[#F5F1E7]/70">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <span className="font-medium text-[#F5F1E7]">{content.title} &mdash; Administration Portal</span>
          <span className="font-mono text-[#FFD600]">v1.0.0</span>
        </div>
      </footer>
    </div>
  );
}
