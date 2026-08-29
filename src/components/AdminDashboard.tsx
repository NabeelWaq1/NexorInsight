'use client';

import React, { useState, useEffect } from 'react';

interface ResponseRow {
  id: string;
  interview_id: string;
  organization: string;
  question_id: string;
  main_question: string;
  original_answer: string;
  response_method: string;
  detected_language: string;
  english_translation: string | null;
  followup_question: string | null;
  followup_answer: string | null;
  answer_quality: string;
  detected_level: string;
  export_ready_text: string;
  created_at: string;
}

interface CompletedInterview {
  id: string;
  participant_id: string;
  organization: string;
  language: string;
  language_tier: string;
  started_at: string;
  completed_at: string;
  status: string;
  responses: ResponseRow[];
}

interface AdminDashboardProps {
  onSignOut: () => void;
}

const EXPORT_HEADERS = [
  'Interview ID',
  'Participant ID',
  'Organization',
  'Language',
  'Question ID',
  'Main Question',
  'Original Answer',
  'Followup Question',
  'Followup Answer',
  'Answer Quality',
  'Response Method',
  'Timestamp',
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onSignOut }) => {
  const [interviews, setInterviews] = useState<CompletedInterview[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedInterviewId, setExpandedInterviewId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  useEffect(() => {
    fetchInterviews();
  }, []);

  const fetchInterviews = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/interviews');
      const data = await res.json();
      if (data && data.interviews) {
        setInterviews(data.interviews);
      }
    } catch (err) {
      console.error('[AdminDashboard] Failed to fetch interviews:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteInterview = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this interview and all its responses? This action cannot be undone.')) {
      return;
    }

    setIsDeleting(id);
    try {
      const res = await fetch(`/api/admin/interviews/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setInterviews((prev) => prev.filter((i) => i.id !== id));
        if (expandedInterviewId === id) {
          setExpandedInterviewId(null);
        }
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to delete interview');
      }
    } catch (err) {
      console.error('Failed to delete interview:', err);
      alert('An error occurred while deleting the interview.');
    } finally {
      setIsDeleting(null);
    }
  };

  const filteredInterviews = interviews.filter((interview) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.trim().toLowerCase();
    const pId = String(interview.participant_id || '').toLowerCase();
    return pId.includes(query);
  });

  const toggleDetails = (id: string) => {
    setExpandedInterviewId((prev) => (prev === id ? null : id));
  };

  const handleExportCSV = () => {
    const rows: string[][] = [EXPORT_HEADERS];

    interviews.forEach((interview) => {
      interview.responses.forEach((resp) => {
        const dateTime = resp.created_at || interview.completed_at || interview.started_at || '';
        rows.push([
          interview.id || '',
          interview.participant_id || '',
          resp.organization || interview.organization || '',
          interview.language || resp.detected_language || '',
          resp.question_id || '',
          resp.main_question || '',
          resp.original_answer || '',
          resp.followup_question || (resp as any).follow_up_question || '',
          resp.followup_answer || (resp as any).follow_up_answer || '',
          resp.answer_quality || (resp as any).answer_quality_flag || 'sufficient',
          resp.response_method || (resp as any).answer_source || '',
          dateTime,
        ]);
      });
    });

    const csvContent = rows
      .map((row) =>
        row
          .map((val) => {
            const str = String(val);
            if (str.includes(',') || str.includes('"') || str.includes('\n')) {
              return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
          })
          .join(',')
      )
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexor_interview_data_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportJSON = () => {
    const exportObjects: any[] = [];

    interviews.forEach((interview) => {
      interview.responses.forEach((resp) => {
        const dateTime = resp.created_at || interview.completed_at || interview.started_at || '';
        exportObjects.push({
          'Interview ID': interview.id || '',
          'Participant ID': interview.participant_id || '',
          'Organization': resp.organization || interview.organization || '',
          'Language': interview.language || resp.detected_language || '',
          'Question ID': resp.question_id || '',
          'Main Question': resp.main_question || '',
          'Original Answer': resp.original_answer || '',
          'Followup Question': resp.followup_question || (resp as any).follow_up_question || '',
          'Followup Answer': resp.followup_answer || (resp as any).follow_up_answer || '',
          'Answer Quality': resp.answer_quality || (resp as any).answer_quality_flag || 'sufficient',
          'Response Method': resp.response_method || (resp as any).answer_source || '',
          'Timestamp': dateTime,
        });
      });
    });

    const jsonContent = JSON.stringify(exportObjects, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexor_interview_data_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleOpenGoogleSheet = () => {
    const sheetUrl =
      process.env.NEXT_PUBLIC_GOOGLE_SHEET_URL ||
      'https://docs.google.com/spreadsheets/d/1AvN8FtAWQapjNzIKLryZauspuAIHupfxKDyQ3epf6xU/edit';
    window.open(sheetUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-6 py-8 flex-1 flex flex-col justify-between space-y-8">
      {/* 1. Header: Nexor Administration with Log Out link */}
      <div className="flex items-center justify-between border-b border-[#15635E] pb-4">
        <h1 className="text-lg font-bold text-[#FFD600]">
          Nexor Administration
        </h1>
        <button
          type="button"
          onClick={onSignOut}
          className="text-xs text-[#FFD600] hover:text-[#E5C200] font-bold underline underline-offset-4 transition-colors cursor-pointer"
        >
          Log Out
        </button>
      </div>

      {/* 2. Data Table showing completed interviews */}
      <div className="flex-1 space-y-4">
        {/* Search Bar & Count Indicator */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="admin-search-input" className="sr-only">
              Search by Participant ID
            </label>
            <input
              id="admin-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Participant ID..."
              className="w-full bg-[#083835] border border-[#186A64] rounded-xl px-4 py-2.5 text-xs text-[#F5F1E7] placeholder-[#F5F1E7]/50 focus:outline-none focus:ring-2 focus:ring-[#FFD600] transition-all shadow-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#FFD600] hover:text-[#E5C200] font-bold cursor-pointer"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>
          {!loading && (
            <div className="text-xs text-[#F5F1E7]/80 font-mono">
              Showing {filteredInterviews.length} of {interviews.length} interviews
            </div>
          )}
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-[#F5F1E7]/70">
            Loading completed interviews...
          </div>
        ) : interviews.length === 0 ? (
          <div className="bg-[#083835] border border-[#186A64] rounded-xl p-8 text-center text-xs text-[#F5F1E7]">
            No completed interviews found.
          </div>
        ) : filteredInterviews.length === 0 ? (
          <div className="bg-[#083835] border border-[#186A64] rounded-xl p-8 text-center text-xs text-[#FFD600] font-medium">
            No matching participant found.
          </div>
        ) : (
          <div className="bg-[#083835] border border-[#186A64] rounded-xl overflow-hidden shadow-md">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#F5F1E7]">
                <thead className="bg-[#073431] border-b border-[#186A64] text-[#FFD600] uppercase tracking-wider font-bold">
                  <tr>
                    <th className="py-3.5 px-4">Participant ID</th>
                    <th className="py-3.5 px-4">Organization</th>
                    <th className="py-3.5 px-4">Date/Time</th>
                    <th className="py-3.5 px-4">Language</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#15635E]">
                  {filteredInterviews.map((interview) => {
                    const isExpanded = expandedInterviewId === interview.id;
                    const dateStr = interview.completed_at
                      ? new Date(interview.completed_at).toLocaleString()
                      : interview.started_at
                      ? new Date(interview.started_at).toLocaleString()
                      : 'N/A';

                    return (
                      <React.Fragment key={interview.id}>
                        <tr className="hover:bg-[#0D504C] transition-colors">
                          <td className="py-3.5 px-4 font-semibold text-[#F5F1E7]">{interview.participant_id}</td>
                          <td className="py-3.5 px-4 text-[#F5F1E7]/90">{interview.organization}</td>
                          <td className="py-3.5 px-4 text-[#F5F1E7]/80 font-mono text-[11px]">{dateStr}</td>
                          <td className="py-3.5 px-4 uppercase text-[#F5F1E7]/90">{interview.language}</td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => toggleDetails(interview.id)}
                              className="text-xs text-[#FFD600] hover:text-[#E5C200] font-bold underline underline-offset-4 cursor-pointer mr-4"
                            >
                              {isExpanded ? 'Hide Details' : 'View Details'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteInterview(interview.id)}
                              disabled={isDeleting === interview.id}
                              className="text-xs text-red-400 hover:text-red-300 font-bold underline underline-offset-4 cursor-pointer disabled:opacity-50"
                            >
                              {isDeleting === interview.id ? 'Deleting...' : 'Delete'}
                            </button>
                          </td>
                        </tr>

                        {/* Detailed question-by-question responses */}
                        {isExpanded && (
                          <tr>
                            <td colSpan={5} className="bg-[#062B28] p-4 border-t border-[#186A64]">
                              <div className="space-y-4">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-[#FFD600]">
                                  Participant ID: {interview.participant_id} — Responses ({interview.responses.length})
                                </h4>

                                {interview.responses.length === 0 ? (
                                  <p className="text-xs text-[#F5F1E7]/70">No response data recorded.</p>
                                ) : (
                                  <div className="space-y-3">
                                    {interview.responses.map((resp, idx) => {
                                      const fuQ = resp.followup_question || (resp as any).follow_up_question;
                                      const fuAns = resp.followup_answer || (resp as any).follow_up_answer;
                                      const quality = resp.answer_quality || (resp as any).answer_quality_flag;
                                      const method = resp.response_method || (resp as any).answer_source;

                                      return (
                                        <div
                                          key={resp.id || idx}
                                          className="bg-[#083835] border border-[#186A64] rounded-lg p-4 text-xs space-y-2 text-[#F5F1E7]"
                                        >
                                          <div className="flex items-center justify-between border-b border-[#15635E] pb-2">
                                            <span className="font-bold text-[#FFD600]">
                                              Q{resp.question_id}: {resp.main_question}
                                            </span>
                                            <div className="flex items-center space-x-2 text-[11px]">
                                              <span className="px-2 py-0.5 rounded bg-[#062B28] text-[#FFD600] border border-[#186A64] font-medium uppercase">
                                                Method: {method}
                                              </span>
                                              <span className="px-2 py-0.5 rounded bg-[#062B28] text-[#FFD600] border border-[#186A64] font-medium">
                                                Quality: {quality}
                                              </span>
                                              <span className="px-2 py-0.5 rounded bg-[#062B28] text-[#FFD600] border border-[#186A64] font-medium">
                                                Level: {resp.detected_level}
                                              </span>
                                            </div>
                                          </div>

                                          <div>
                                            <span className="text-[#FFD600] block font-semibold">Original Answer:</span>
                                            <p className="text-[#F5F1E7]">{resp.original_answer || '(Empty)'}</p>
                                          </div>

                                          {fuQ && (
                                            <div className="pt-2 border-t border-[#15635E] space-y-1">
                                              <span className="text-[#FFD600] block font-semibold">
                                                Followup Question: {fuQ}
                                              </span>
                                              <span className="text-[#FFD600] block font-semibold mt-1">Followup Answer:</span>
                                              <p className="text-[#F5F1E7]">{fuAns || '(No response provided)'}</p>
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* 3. Export Section with side-by-side buttons */}
      <div className="pt-4 border-t border-[#15635E]">
        <div className="flex flex-col sm:flex-row items-center justify-start gap-4">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={interviews.length === 0}
            className="w-full sm:w-auto px-6 py-3 bg-[#FCD600] hover:bg-[#E5C200] text-[#00514B] text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-md disabled:opacity-50"
          >
            Export CSV
          </button>

          <button
            type="button"
            onClick={handleExportJSON}
            disabled={interviews.length === 0}
            className="w-full sm:w-auto px-6 py-3 bg-[#FCD600] hover:bg-[#E5C200] text-[#00514B] text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-md disabled:opacity-50"
          >
            Export JSON
          </button>

          <button
            type="button"
            onClick={handleOpenGoogleSheet}
            className="w-full sm:w-auto px-6 py-3 bg-[#FCD600] hover:bg-[#E5C200] text-[#00514B] text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-md"
          >
            Open Google Sheet
          </button>
        </div>
      </div>
    </div>
  );
};
