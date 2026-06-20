import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  ArrowLeft, 
  Clock, 
  User, 
  FileText, 
  CheckCircle, 
  MessageSquare, 
  Send,
  MoreVertical,
  ShieldAlert,
  ArrowUpCircle,
  FileCheck,
  Settings
} from 'lucide-react';
import client from '@/api/client';
import { format } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import RecommendationModal from '@/features/cases/components/RecommendationModal';
import SupervisorDecisionModal from '@/features/cases/components/SupervisorDecisionModal';
import { useAuth } from '@/store/auth-context';
import { motion, AnimatePresence } from 'framer-motion';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const CaseDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'details' | 'timeline' | 'documents'>('details');
  const [noteContent, setNoteContent] = useState('');
  const [isRecommendationModalOpen, setIsRecommendationModalOpen] = useState(false);
  const [isSupervisorModalOpen, setIsSupervisorModalOpen] = useState(false);
  const [isAssignDropdownOpen, setIsAssignDropdownOpen] = useState(false);

  const { data: caseData, isLoading } = useQuery({
    queryKey: ['case', id],
    queryFn: async () => {
      const res = await client.get(`/cases/${id}/`);

      return res.data;
    }
  });

  const { data: recommendations } = useQuery({
    queryKey: ['recommendations', id],
    queryFn: async () => {
      const res = await client.get(`/cases/${id}/recommendations/`);

      return res.data;
    },
    enabled: !!caseData,
  });

  const { data: notes } = useQuery({
    queryKey: ['notes', id],
    queryFn: async () => {
      const res = await client.get(`/notes/${id}/`);

      return res.data;
    }
  });

  const { data: reviewers } = useQuery({
    queryKey: ['reviewers'],
    queryFn: async () => {
      if (user?.role === 'ADMIN' || user?.role === 'SUPERVISOR') {
        const res = await client.get('/users/reviewers/');

        return res.data;
      }
      return [];
    },
    enabled: !!user,
  });

  const assignMutation = useMutation({
    mutationFn: (reviewerId: string) => client.post(`/cases/${id}/assign/`, { reviewer_id: reviewerId }),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['case', id] });
      setIsAssignDropdownOpen(false);
    }
  });

  const addNoteMutation = useMutation({
    mutationFn: (content: string) => client.post(`/notes/${id}/`, { note_type: 'CLINICAL', content }),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes', id] });
      setNoteContent('');
    }
  });

  const activeRecommendation = recommendations?.[0];

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center h-screen bg-slate-50">
      <div className="w-16 h-16 border-4 border-healthcare-600 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Loading Case Intelligence</p>
    </div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 max-w-7xl mx-auto pb-20"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-500 hover:text-healthcare-600 font-bold transition-colors"
        >
          <ArrowLeft size={20} />
          Back to Inventory
        </button>
        <div className="flex gap-2">
          {user?.role === 'REVIEWER' && caseData.status === 'IN_REVIEW' && caseData.assigned_reviewer_id === user.id && (
            <button 
              onClick={() => setIsRecommendationModalOpen(true)}
              className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-bold shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all active:scale-95 flex items-center gap-2"
            >
              <CheckCircle size={18} />
              Submit Recommendation
            </button>
          )}

          {(user?.role === 'SUPERVISOR' || user?.role === 'ADMIN') && caseData.status === 'REVIEW_SUBMITTED' && (
            <button 
              onClick={() => setIsSupervisorModalOpen(true)}
              className="bg-healthcare-600 text-white px-6 py-2 rounded-xl font-bold shadow-lg shadow-healthcare-100 hover:bg-healthcare-700 transition-all active:scale-95 flex items-center gap-2"
            >
              <ShieldAlert size={18} />
              Supervisor Decision
            </button>
          )}

          <div className="relative">
            <button className="bg-white text-slate-600 px-4 py-2 rounded-xl border border-slate-200 font-bold hover:bg-slate-50 transition-all flex items-center gap-2">
              <MoreVertical size={18} />
              More
            </button>
          </div>
        </div>
      </div>

      <RecommendationModal 
        isOpen={isRecommendationModalOpen}
        onClose={() => setIsRecommendationModalOpen(false)}
        caseId={id!}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['case', id] });
          queryClient.invalidateQueries({ queryKey: ['recommendations', id] });
        }}
      />

      <SupervisorDecisionModal
        isOpen={isSupervisorModalOpen}
        onClose={() => setIsSupervisorModalOpen(false)}
        recommendationId={activeRecommendation?.id}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['case', id] });
          queryClient.invalidateQueries({ queryKey: ['recommendations', id] });
        }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Case Details & Workflow */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-8">
            <div className="flex items-start justify-between mb-8">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs font-black text-healthcare-600 bg-healthcare-50 px-2 py-1 rounded-lg">
                    {caseData.case_number}
                  </span>
                  <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{caseData.case_type}</span>
                </div>
                <h1 className="text-2xl font-black text-slate-900 leading-tight">{caseData.title}</h1>
              </div>
              <div className="text-right">
                <span className="block text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">Global Status</span>
                <span className={cn(
                  "px-4 py-2 rounded-xl text-xs font-black uppercase border",
                  caseData.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                  caseData.status === 'IN_REVIEW' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                  'bg-amber-50 text-amber-700 border-amber-100'
                )}>
                  {caseData.status.replace('_', ' ')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-6 py-6 border-y border-slate-50">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Patient ID</p>
                <p className="font-bold text-slate-700 uppercase">{caseData.patient_code}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Priority</p>
                <p className={cn("font-black", caseData.priority === 'HIGH' ? 'text-rose-600' : 'text-slate-700')}>{caseData.priority}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">SLA Deadline</p>
                <p className="font-bold text-slate-700 flex items-center gap-1">
                  <Clock size={14} className="text-slate-400" />
                  {format(new Date(caseData.due_date), 'MMM dd, yyyy')}
                </p>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-sm font-black text-slate-900 uppercase mb-4 tracking-wider flex items-center gap-2">
                <FileText size={18} className="text-healthcare-600" />
                Clinical Case Profile
              </h3>
              <p className="text-slate-600 leading-relaxed font-medium bg-slate-50/50 p-6 rounded-2xl border border-slate-100">
                {caseData.description}
              </p>
            </div>
          </div>

          <div className="flex gap-4 border-b border-slate-200">
            {['details', 'timeline', 'documents'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={cn(
                  "px-6 py-4 text-sm font-black uppercase tracking-widest transition-all border-b-2 capitalize",
                  activeTab === tab 
                    ? "border-healthcare-600 text-healthcare-600" 
                    : "border-transparent text-slate-400 hover:text-slate-600"
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="min-h-[400px]"
            >
              {activeTab === 'details' && (
                <div className="space-y-6">
                  {activeRecommendation && (
                    <div className={cn(
                      "rounded-3xl p-6 border transition-all shadow-sm",
                      activeRecommendation.supervisor_decision === 'APPROVED' ? 'bg-emerald-50 border-emerald-100' : 
                      activeRecommendation.supervisor_decision === 'RETURNED' ? 'bg-amber-50 border-amber-100' : 
                      'bg-slate-50 border-slate-100'
                    )}>
                      <div className="flex items-center gap-3 mb-4">
                        <div className={cn(
                          "p-2 rounded-xl text-white",
                          activeRecommendation.supervisor_decision === 'APPROVED' ? 'bg-emerald-600' : 'bg-slate-600'
                        )}>
                          <FileCheck size={20} />
                        </div>
                        <div>
                          <h4 className="text-sm font-black text-slate-900 leading-tight">Reviewer Recommendation</h4>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                            {activeRecommendation.supervisor_decision ? `Final Action: ${activeRecommendation.supervisor_decision}` : 'Submitted for Oversight'}
                          </p>
                        </div>
                      </div>
                      <div className="bg-white/50 rounded-2xl p-6 border border-white/40">
                        <p className="text-xs font-black text-slate-800 uppercase mb-2">Recommendation: {activeRecommendation.recommendation}</p>
                        <p className="text-sm text-slate-700 font-medium leading-relaxed italic mb-4">"{activeRecommendation.rationale}"</p>
                        {activeRecommendation.supervisor_feedback && (
                          <div className="mt-4 pt-4 border-t border-white/60">
                            <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Supervisor Feedback</p>
                            <p className="text-sm text-slate-900 font-bold">{activeRecommendation.supervisor_feedback}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
                    <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
                      <h3 className="text-sm font-black text-slate-700 uppercase flex items-center gap-2">
                        <MessageSquare size={18} className="text-healthcare-600" />
                        Clinical Progress Notes
                      </h3>
                    </div>
                    <div className="p-8 space-y-6 max-h-[500px] overflow-y-auto">
                      {notes?.length === 0 ? (
                        <p className="text-center text-slate-400 py-10 font-bold italic">Diagnostic log is currently empty.</p>
                      ) : notes?.map((note: any) => (
                        <div key={note.id} className="flex gap-4">
                          <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center shrink-0 font-black text-slate-400 uppercase text-xs">
                            {note.user?.full_name[0] || 'U'}
                          </div>
                          <div className="bg-slate-50 rounded-[24px] p-5 flex-1 border border-slate-100">
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{note.user?.full_name || 'Reviewer'}</span>
                              <span className="text-[10px] font-bold text-slate-400">{format(new Date(note.created_at), 'MMM dd, HH:mm')}</span>
                            </div>
                            <p className="text-sm text-slate-700 font-medium leading-relaxed">{note.content}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="p-6 border-t border-slate-100 bg-white">
                      <div className="relative">
                        <textarea 
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 pr-12 focus:ring-2 focus:ring-healthcare-500 transition-all font-medium min-h-[120px] shadow-inner"
                          placeholder="Document clinical evidence and analysis..."
                          value={noteContent}
                          onChange={(e) => setNoteContent(e.target.value)}
                        />
                        <button 
                          disabled={!noteContent.trim() || addNoteMutation.isPending}
                          onClick={() => addNoteMutation.mutate(noteContent)}
                          className="absolute bottom-4 right-4 p-3 bg-healthcare-600 text-white rounded-2xl shadow-xl hover:bg-healthcare-700 disabled:opacity-50 transition-all active:scale-95"
                        >
                          <Send size={20} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'timeline' && (
                <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-8">
                  <div className="space-y-8 relative before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                    {[
                      { date: caseData.created_at, action: 'Case Initialized', user: 'System System' },
                      ...(caseData.assigned_at ? [{ date: caseData.assigned_at, action: 'Reviewer Assigned', user: 'Supervisor' }] : []),
                      ...(activeRecommendation ? [{ date: activeRecommendation.submitted_at, action: 'Recommendation Submitted', user: caseData.assigned_reviewer?.full_name }] : []),
                      ...(caseData.completed_at ? [{ date: caseData.completed_at, action: 'Case Completed', user: 'Supervisor' }] : []),
                    ].map((item, idx) => (
                      <div key={idx} className="flex gap-8 relative">
                        <div className="w-8 h-8 rounded-full bg-white border-2 border-healthcare-500 z-10 flex items-center justify-center shrink-0">
                          <div className="w-2 h-2 rounded-full bg-healthcare-500"></div>
                        </div>
                        <div>
                          <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{format(new Date(item.date), 'MMM dd, yyyy HH:mm')}</p>
                          <p className="font-black text-slate-900">{item.action}</p>
                          <p className="text-xs font-bold text-slate-500">Performed by: {item.user}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {activeTab === 'documents' && (
                <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-8">
                   <h3 className="text-lg font-black text-slate-900 mb-6">Patient Clinical Artifacts</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {['MRA_BRAIN_SCAN_001.DICOM', 'LAB_REPORTS_MAY_2026.PDF', 'CLINICAL_SUMMARY_DRAFT.DOCX'].map(doc => (
                        <div key={doc} className="p-5 border border-slate-100 rounded-3xl flex items-center justify-between hover:bg-slate-50 transition-all cursor-pointer group hover:border-healthcare-100 shadow-sm">
                          <div className="flex items-center gap-3">
                            <div className="p-3 bg-slate-50 text-slate-400 rounded-2xl group-hover:bg-healthcare-50 group-hover:text-healthcare-600 transition-colors">
                              <FileText size={24} />
                            </div>
                            <div>
                              <p className="text-sm font-black text-slate-700">{doc}</p>
                              <p className="text-[10px] font-bold text-slate-400 uppercase">Uploaded Just Now</p>
                            </div>
                          </div>
                          <CheckCircle size={18} className="text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      ))}
                   </div>
                   <div className="mt-8 p-12 border-2 border-dashed border-slate-200 rounded-[40px] text-center flex flex-col items-center gap-4 bg-slate-50/50 hover:border-healthcare-300 transition-colors cursor-pointer group">
                      <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-xl text-slate-300 group-hover:text-healthcare-600 transition-colors">
                        <ArrowUpCircle size={40} strokeWidth={1.5} />
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-800">Injest Additional Clinical Records</p>
                        <p className="text-xs text-slate-400 font-bold mt-1 uppercase tracking-widest">HL7 / DICOM / PDF Support</p>
                      </div>
                   </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right Column: Case Management Info */}
        <div className="space-y-6">
          <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-8">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] mb-6 pb-4 border-b border-slate-50">Logistics & Assignment</h3>
            <div className="space-y-8">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-3xl bg-healthcare-50 text-healthcare-600 flex items-center justify-center font-black tracking-tighter text-xl shrink-0">
                  {caseData.assigned_reviewer?.full_name[0] || '?'}
                </div>
                <div className="flex-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase leading-none mb-1 tracking-widest">Medical Reviewer</p>
                  <p className="text-sm font-black text-slate-800">{caseData.assigned_reviewer?.full_name || 'Unassigned'}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-3xl bg-slate-50 text-slate-400 flex items-center justify-center shrink-0">
                  <User size={24} />
                </div>
                <div className="flex-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase leading-none mb-1 tracking-widest">Intake Specialist</p>
                  <p className="text-sm font-black text-slate-800">System (Auto-Injest)</p>
                </div>
              </div>
            </div>
            
            {(user?.role === 'ADMIN' || user?.role === 'SUPERVISOR') && (
              <div className="mt-10 relative">
                <button 
                  onClick={() => setIsAssignDropdownOpen(!isAssignDropdownOpen)}
                  className="w-full bg-slate-900 hover:bg-black text-white font-black py-4 rounded-2xl transition-all flex items-center justify-center gap-2 shadow-xl shadow-slate-200 active:scale-95"
                >
                  <Settings size={18} />
                  {caseData.assigned_reviewer ? 'Change Assignment' : 'Assign to Reviewer'}
                </button>
                
                <AnimatePresence>
                  {isAssignDropdownOpen && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute bottom-full left-0 right-0 mb-4 bg-white border border-slate-100 shadow-2xl rounded-3xl overflow-hidden z-20"
                    >
                      <div className="p-4 bg-slate-50 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">Reviewer Personnel</div>
                      <div className="max-h-60 overflow-y-auto">
                        {reviewers?.map((rev: any) => (
                          <button
                            key={rev.id}
                            onClick={() => assignMutation.mutate(rev.id)}
                            disabled={assignMutation.isPending}
                            className="w-full px-5 py-4 text-left text-sm font-black text-slate-700 hover:bg-healthcare-50 transition-colors flex items-center gap-3 border-b border-slate-50 last:border-0"
                          >
                            <div className="w-8 h-8 rounded-xl bg-healthcare-100 text-healthcare-600 flex items-center justify-center text-xs">{rev.full_name[0]}</div>
                            {rev.full_name}
                          </button>
                        ))}
                        {(!reviewers || reviewers.length === 0) && (
                          <div className="p-6 text-center text-xs font-bold text-slate-400">No active reviewers available</div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-gradient-to-br from-healthcare-600 to-healthcare-800 rounded-[40px] shadow-2xl shadow-healthcare-200 p-10 text-white relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all"></div>
            <ShieldAlert size={40} className="mb-6 opacity-40" />
            <h3 className="text-2xl font-black mb-3">Regulatory Guard</h3>
            <p className="text-healthcare-50 text-sm font-medium leading-relaxed mb-8 opacity-90">
              HIPAA-compliant simulation active. All interactions are being logged for audit and compliance monitoring.
            </p>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.2em] bg-white/10 w-fit px-4 py-2 rounded-2xl border border-white/20 backdrop-blur-sm">
              <FileCheck size={14} />
              Secured Session
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default CaseDetailPage;
