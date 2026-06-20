import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { 
  Search, 
  Filter, 
  Plus, 
  ChevronRight,

  MoreVertical,
  Calendar,
  AlertTriangle,
  User as UserIcon,
  Activity
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import client from '@/api/client';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import NewCaseModal from '@/features/cases/components/NewCaseModal';


const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    PENDING_ASSIGNMENT: "bg-slate-100 text-slate-700 border-slate-200",
    ASSIGNED: "bg-healthcare-50 text-healthcare-700 border-healthcare-100",
    IN_REVIEW: "bg-amber-50 text-amber-700 border-amber-100",
    REVIEW_SUBMITTED: "bg-blue-50 text-blue-700 border-blue-100",
    COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-100",
    RETURNED: "bg-rose-50 text-rose-700 border-rose-100",
    CANCELLED: "bg-slate-200 text-slate-400 border-slate-300 strike-through",
  };

  return (
    <span className={cn(
      "px-3 py-1 rounded-full text-xs font-black uppercase tracking-tight border",
      styles[status] || "bg-slate-100 text-slate-700"
    )}>
      {status.replace(/_/g, ' ')}
    </span>
  );
};

const PriorityBadge = ({ priority }: { priority: string }) => {
  const styles: Record<string, string> = {
    HIGH: "text-rose-600",
    MEDIUM: "text-amber-600",
    LOW: "text-emerald-600",
  };
  return (
    <span className={cn("flex items-center gap-1 text-xs font-black uppercase", styles[priority])}>
      {priority === 'HIGH' && <AlertTriangle size={14} />}
      {priority}
    </span>
  );
};

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

const CaseListPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: cases, isLoading, refetch } = useQuery({
    queryKey: ['cases', statusFilter],
    queryFn: async () => {
      const params = statusFilter ? { status: statusFilter } : {};
      const res = await client.get('/cases/', { params });

      return res.data;
    }
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Case Inventory</h1>
          <p className="text-slate-500 font-medium">Manage and track clinical review assignments</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-healthcare-600 hover:bg-healthcare-700 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-healthcare-200 flex items-center gap-2 transition-all active:scale-95"
        >
          <Plus size={20} />
          New Case
        </button>
      </div>

      <NewCaseModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={() => refetch()}
      />


      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Search by case ID, patient, or reviewer..." 
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-healthcare-500 font-medium text-slate-700"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <select 
            className="bg-slate-50 border-none rounded-2xl px-4 py-3 font-bold text-slate-600 focus:ring-2 focus:ring-healthcare-500 text-sm cursor-pointer"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="PENDING_ASSIGNMENT">Pending Assignment</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_REVIEW">In Review</option>
            <option value="COMPLETED">Completed</option>
          </select>
          <button className="bg-slate-50 text-slate-600 p-3 rounded-2xl hover:bg-slate-100 transition-colors">
            <Filter size={20} />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-50 uppercase text-[10px] font-black tracking-widest text-slate-400">
                <th className="px-6 py-5">Case Info</th>
                <th className="px-6 py-5">Patient & Type</th>
                <th className="px-6 py-5">Status</th>
                <th className="px-6 py-5">SLA Deadline</th>
                <th className="px-6 py-5">Reviewer</th>
                <th className="px-6 py-5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                Array.from({length: 5}).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-6 py-8"><div className="h-6 bg-slate-50 rounded-full animate-pulse w-full"></div></td>
                  </tr>
                ))
              ) : cases?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-bold">No cases found</td>
                </tr>
              ) : cases?.map((item: any) => (
                <tr 
                  key={item.id} 
                  className="group hover:bg-slate-50/50 transition-colors cursor-pointer"
                  onClick={() => navigate(`/cases/${item.id}`)}
                >
                  <td className="px-6 py-5">
                    <p className="text-xs font-black text-healthcare-600 mb-1">{item.case_number}</p>
                    <p className="text-sm font-bold text-slate-900 group-hover:text-healthcare-600 transition-colors line-clamp-1">{item.title}</p>
                  </td>
                  <td className="px-6 py-5">
                    <p className="text-sm font-bold text-slate-800">{item.patient_code}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-black uppercase text-slate-400 bg-slate-100 px-1.5 rounded">{item.case_type}</span>
                      <PriorityBadge priority={item.priority} />
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Calendar size={14} className="text-slate-400" />
                      <span className="text-sm font-bold">{format(new Date(item.due_date), 'MMM dd, HH:mm')}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    {item.assigned_reviewer ? (
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-healthcare-100 flex items-center justify-center text-[10px] font-black text-healthcare-700">
                          {item.assigned_reviewer.full_name[0]}
                        </div>
                        <span className="text-sm font-bold text-slate-700">{item.assigned_reviewer.full_name}</span>
                      </div>
                    ) : (
                      <span className="text-xs font-bold text-slate-400 flex items-center gap-1 italic">
                        <UserIcon size={12} />
                        Unassigned
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-5 text-right">
                    <button className="text-slate-300 hover:text-slate-600 transition-colors">
                      <ChevronRight size={20} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
};

export default CaseListPage;

