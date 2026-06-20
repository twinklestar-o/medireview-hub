import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { X, Loader2, CheckCircle, RotateCcw, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import client from '@/api/client';

const decisionSchema = z.object({
  decision: z.enum(["APPROVED", "RETURNED", "ESCALATED"]),
  feedback: z.string().min(10, "Please provide at least a brief explanation for your decision"),
});

type DecisionFormValues = z.infer<typeof decisionSchema>;

interface SupervisorDecisionModalProps {
  isOpen: boolean;
  onClose: () => void;
  recommendationId: string;
  onSuccess: () => void;
}

const SupervisorDecisionModal: React.FC<SupervisorDecisionModalProps> = ({ isOpen, onClose, recommendationId, onSuccess }) => {
  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm<DecisionFormValues>({
    resolver: zodResolver(decisionSchema),
    defaultValues: {
      decision: "APPROVED",
    }
  });

  const selectedDecision = watch("decision");

  const onSubmit = async (data: DecisionFormValues) => {
    try {
      await client.patch(`/recommendations/${recommendationId}/supervisor-decision/`, data);

      reset();
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Failed to submit supervisor decision", error);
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
            className="relative bg-white w-full max-w-lg rounded-[32px] shadow-2xl overflow-hidden"
          >
            <div className={`px-8 py-6 border-b border-slate-50 flex items-center justify-between text-white ${
              selectedDecision === 'APPROVED' ? 'bg-emerald-600' : 
              selectedDecision === 'RETURNED' ? 'bg-amber-600' : 'bg-rose-600'
            } transition-colors duration-500`}>
              <div className="flex items-center gap-3">
                {selectedDecision === 'APPROVED' && <CheckCircle size={24} />}
                {selectedDecision === 'RETURNED' && <RotateCcw size={24} />}
                {selectedDecision === 'ESCALATED' && <AlertTriangle size={24} />}
                <div>
                  <h2 className="text-xl font-black tracking-tight">Supervisor Decision</h2>
                  <p className="text-xs font-bold uppercase tracking-widest opacity-80">Final Oversight Review</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-xl transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-8">
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-4 px-1">Action</label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: "APPROVED", label: "Approve", icon: CheckCircle, color: "peer-checked:bg-emerald-600 peer-checked:text-white text-emerald-600" },
                      { id: "RETURNED", label: "Return", icon: RotateCcw, color: "peer-checked:bg-amber-600 peer-checked:text-white text-amber-600" },
                      { id: "ESCALATED", label: "Escalate", icon: AlertTriangle, color: "peer-checked:bg-rose-600 peer-checked:text-white text-rose-600" },
                    ].map((type) => (
                      <label key={type.id} className="cursor-pointer">
                        <input 
                          type="radio" 
                          {...register('decision')}
                          value={type.id}
                          className="peer sr-only"
                        />
                        <div className={`flex flex-col items-center gap-2 py-4 border border-slate-100 rounded-2xl font-black text-xs transition-all hover:bg-slate-50 ${type.color}`}>
                          <type.icon size={20} />
                          {type.label}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 px-1">Supervisor Feedback</label>
                  <textarea 
                    {...register('feedback')}
                    rows={4}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-healthcare-500 transition-all font-medium text-sm"
                    placeholder="Provide detailed feedback for the reviewer or case file..."
                  />
                  {errors.feedback && <p className="mt-1 text-xs text-rose-500 font-bold px-1">{errors.feedback.message}</p>}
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
                  className={`flex-[2] py-4 px-6 text-white rounded-2xl font-black shadow-xl transition-all flex items-center justify-center gap-2 ${
                    selectedDecision === 'APPROVED' ? 'bg-emerald-600 shadow-emerald-200 hover:bg-emerald-700' :
                    selectedDecision === 'RETURNED' ? 'bg-amber-600 shadow-amber-200 hover:bg-amber-700' :
                    'bg-rose-600 shadow-rose-200 hover:bg-rose-700'
                  }`}
                >
                  {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : "Record Decision"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default SupervisorDecisionModal;
