import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { X, Loader2, ClipboardList, User, Tag, AlertCircle, Clock } from 'lucide-react';

import { motion, AnimatePresence } from 'framer-motion';
import client from '@/api/client';

const caseSchema = z.object({
  title: z.string().min(10, "Title must be at least 10 characters"),
  patient_code: z.string().min(4, "Invalid patient code"),
  case_type: z.string().min(1, "Case type required"),
  requested_service: z.string().min(5, "Service details required"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
  due_date: z.string().min(1, "Due date is required"),
  description: z.string().min(20, "Please provide more clinical details"),
});


type CaseFormValues = z.infer<typeof caseSchema>;

interface NewCaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const NewCaseModal: React.FC<NewCaseModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<CaseFormValues>({
    resolver: zodResolver(caseSchema),
    defaultValues: {
      case_type: "Prior Authorization",
      priority: "MEDIUM",
      due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    }
  });


  const onSubmit = async (data: CaseFormValues) => {
    try {
      setSubmitError(null);
      // Ensure date is sent as ISO string for Python backend
      const payload = {
        ...data,
        due_date: new Date(data.due_date).toISOString()
      };
      await client.post('/cases/', payload);

      reset();
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error("Failed to create case", error);
      setSubmitError(error.response?.data?.detail || "An unexpected error occurred. Please try again.");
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
            className="relative bg-white w-full max-w-2xl rounded-[32px] shadow-2xl overflow-hidden"
          >
            <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between bg-white sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-healthcare-600 rounded-2xl flex items-center justify-center text-white">
                  <ClipboardList size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">Create Clinical Review</h2>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">New Case Intake</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-8 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 px-1">Case Title</label>
                  <div className="relative">
                    <ClipboardList className="absolute left-3 top-3.5 text-slate-400" size={18} />
                    <input 
                      {...register('title')}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-healthcare-500 transition-all font-medium"
                      placeholder="e.g. Brain MRI Prior Authorization - John Doe"
                    />
                  </div>
                  {errors.title && <p className="mt-1 text-xs text-rose-500 font-bold px-1">{errors.title.message}</p>}
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 px-1">Patient Code</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3.5 text-slate-400" size={18} />
                    <input 
                      {...register('patient_code')}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-healthcare-500 transition-all font-medium"
                      placeholder="PT-XXXX"
                    />
                  </div>
                  {errors.patient_code && <p className="mt-1 text-xs text-rose-500 font-bold px-1">{errors.patient_code.message}</p>}
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 px-1">Priority</label>
                  <select 
                    {...register('priority')}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-healthcare-500 transition-all font-bold text-slate-700"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 px-1">Case Type</label>
                  <select 
                    {...register('case_type')}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-healthcare-500 transition-all font-bold text-slate-700"
                  >
                    <option value="Prior Authorization">Prior Authorization</option>
                    <option value="Medical Necessity Review">Medical Necessity Review</option>
                    <option value="Claim Review">Claim Review</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 px-1">Requested Service</label>
                  <div className="relative">
                    <Tag className="absolute left-3 top-3.5 text-slate-400" size={18} />
                    <input 
                      {...register('requested_service')}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-healthcare-500 transition-all font-medium"
                      placeholder="e.g. Lumbar Spine MRI"
                    />
                  </div>
                  {errors.requested_service && <p className="mt-1 text-xs text-rose-500 font-bold px-1">{errors.requested_service.message}</p>}
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 px-1">SLA Due Date</label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-3.5 text-slate-400" size={18} />
                    <input 
                      type="date"
                      {...register('due_date')}
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-healthcare-500 transition-all font-medium"
                    />
                  </div>
                  {errors.due_date && <p className="mt-1 text-xs text-rose-500 font-bold px-1">{errors.due_date.message}</p>}
                </div>


                <div className="md:col-span-2">
                  <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 px-1">Clinical Description</label>
                  <textarea 
                    {...register('description')}
                    rows={4}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-healthcare-500 transition-all font-medium"
                    placeholder="Provide relevant medical history and objective clinical findings..."
                  />
                  {errors.description && <p className="mt-1 text-xs text-rose-500 font-bold px-1">{errors.description.message}</p>}
                </div>
                
                {submitError && (
                  <div className="md:col-span-2 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 font-bold text-sm">
                    <AlertCircle size={20} />
                    {submitError}
                  </div>
                )}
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
                  className="flex-[2] py-4 px-6 bg-healthcare-600 text-white rounded-2xl font-black shadow-xl shadow-healthcare-200 hover:bg-healthcare-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" size={20} /> : "Initialize Case"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default NewCaseModal;
