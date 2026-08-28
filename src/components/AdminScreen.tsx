'use client';

import React, { useState, useEffect } from 'react';
import { ContentDictionary } from '../content/types';
import { supabaseClient } from '../lib/supabaseClient';
import { AdminDashboard } from './AdminDashboard';

interface AdminScreenProps {
  content: ContentDictionary;
}

export const AdminScreen: React.FC<AdminScreenProps> = ({ content }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [session, setSession] = useState<any>(null);

  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('demo=1')) {
      setIsDemo(true);
    }

    supabaseClient.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setSession(session);
      }
    });

    const {
      data: { subscription },
    } = supabaseClient.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.session) {
        setErrorMsg('Invalid email or password');
      } else {
        setSession(data.session);
      }
    } catch {
      setErrorMsg('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabaseClient.auth.signOut();
    setSession(null);
    setIsDemo(false);
  };

  if (session || isDemo) {
    return <AdminDashboard onSignOut={handleSignOut} />;
  }

  return (
    <div className="w-full max-w-md mx-auto px-6 py-12 sm:py-16 my-auto">
      <div className="text-left mb-8 space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#FFD600]">
          {content.admin.title}
        </h1>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6 bg-[#083835] border border-[#186A64] rounded-2xl p-6 sm:p-8 shadow-md">
        {errorMsg && (
          <div className="p-3.5 bg-[#073431] border border-[#186A64] rounded-xl text-xs text-[#FFD600] font-medium">
            ⚠️ {errorMsg}
          </div>
        )}

        <div>
          <label
            htmlFor="admin-email"
            className="block text-xs font-bold uppercase tracking-wider text-[#FFD600] mb-2"
          >
            {content.admin.emailLabel}
          </label>
          <input
            id="admin-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={content.admin.emailPlaceholder}
            className="w-full bg-[#F5F1E7] border border-[#F5F1E7] rounded-xl px-4 py-3 text-sm text-[#00514B] placeholder-[#00514B]/60 focus:outline-none focus:ring-2 focus:ring-[#FFD600] transition-all"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="block text-xs font-bold uppercase tracking-wider text-[#FFD600] mb-2"
          >
            {content.admin.passwordLabel}
          </label>
          <input
            id="admin-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={content.admin.passwordPlaceholder}
            className="w-full bg-[#F5F1E7] border border-[#F5F1E7] rounded-xl px-4 py-3 text-sm text-[#00514B] placeholder-[#00514B]/60 focus:outline-none focus:ring-2 focus:ring-[#FFD600] transition-all"
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#FCD600] hover:bg-[#E5C200] text-[#00514B] font-bold text-sm uppercase tracking-wider rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-[#FFD600] focus:ring-offset-2 focus:ring-offset-[#083835] cursor-pointer disabled:opacity-50 shadow-md"
          >
            {loading ? 'Logging in...' : 'Log In'}
          </button>
        </div>
      </form>
    </div>
  );
};
