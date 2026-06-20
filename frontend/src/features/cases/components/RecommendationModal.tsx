import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { X, Loader2, FileCheck, CheckCircle2 } from 'lucide-react';

import { motion, AnimatePresence } from 'framer-motion';
import client from '@/api/client';

const recommendationSchema = z.object({
  recommendation_type: z.enum(["APPROVE", "DENY", "PARTIAL_APPROVE", "PENDING_CLARIFICATION"]),
  rationale: z.string().min(50, "Rationale must be at least 50 characters to ensure clinical rigor"),
  clinical_notes: z.string().optional(),
});


type RecommendationFormValues = z.infer<typeof recommendationSchema>;

interface RecommendationModalProps {
  isOpen: boolean;
  onClose: () => void;
  caseId: string;
  onSuccess: () => void;
}

const RecommendationModal: React.FC<RecommendationModalProps> = ({ isOpen, onClose, caseId, onSuccess }) => {
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<RecommendationFormValues>({
    resolver: zodResolver(recommendationSchema),
    defaultValues: {
      recommendation_type: "APPROVE",
    }
  });

  const onSubmit = async (data: RecommendationFormValues) => {
    try {
      await client.post(`/recommendations/${caseId}/`, data);

      reset();
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Failed to submit recommendation", error);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-white w-full max-w-xl rounded-[32px] shadow-2xl overflow-hidden"
          >
            <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-600 rounded-2xl flex items-center justify-center text-white">
                  <FileCheck size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">Case Recommendation</h2>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Final Clinical Decision</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-8">
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 px-1">Decision Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: "APPROVE", label: "Approve", color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
                      { id: "DENY", label: "Deny", color: "text-rose-600 bg-rose-50 border-rose-100" },
                      { id: "PARTIAL_APPROVE", label: "Partial", color: "text-amber-600 bg-amber-50 border-amber-100" },
                      { id: "PENDING_CLARIFICATION", label: "Clarify", color: "text-blue-600 bg-blue-50 border-blue-100" },
                    ].map((type) => (
                      <label key={type.id} className="relative cursor-pointer group">
                        <input 
                          type="radio" 
                          {...register('recommendation_type')}
                          value={type.id}
                          className="peer sr-only"
                        />
                        <div className={`py-3 px-4 border rounded-2xl text-center font-black text-sm transition-all peer-checked:ring-2 peer-checked:ring-offset-2 peer-checked:ring-healthcare-500 hover:border-slate-300 ${type.color}`}>
                          {type.label}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 px-1">Clinical Rationale</label>
                  <textarea 
                    {...register('rationale')}
                    rows={5}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-healthcare-500 transition-all font-medium text-sm leading-relaxed"
                    placeholder="Provide evidence-based clinical reasoning for this decision..."
                  />
                  {errors.rationale && <p className="mt-1 text-xs text-rose-500 font-bold px-1">{errors.rationale.message}</p>}
                </div>


                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 px-1">Confidential Notes (Optional)</label>
                  <input 
                    {...register('clinical_notes')}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-healthcare-500 transition-all font-medium text-sm"
                    placeholder="Internal reference only..."
                  />
                </div>
              </div>

              <div className="mt-10 flex gap-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-4 px-6 border border-slate-200 rounded-2xl text-slate-600 font-bold hover:bg-slate-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-[2] py-4 px-6 bg-emerald-600 text-white rounded-2xl font-black shadow-xl shadow-emerald-200 hover:bg-emerald-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : (
                    <>
                      <CheckCircle2 size={20} />
                      Finalize Review
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default RecommendationModal;
