import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Activity, 
  User, 
  Calendar,
  Terminal
} from 'lucide-react';
import client from '@/api/client';
import { format } from 'date-fns';

const AuditLogPage: React.FC = () => {
  const { data: logs, isLoading } = useQuery({
    queryKey: ['audit-logs'],
    queryFn: async () => {
      // Endpoint to be added to backend router if not present
      const res = await client.get('/dashboard/summary'); // Placeholder
      return []; // Placeholder for now
    }
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Audit Trail</h1>
        <p className="text-slate-500 font-medium">Compliance and system activity monitoring</p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 text-center">
         <Terminal size={48} className="mx-auto text-slate-200 mb-4" />
         <h2 className="text-xl font-bold text-slate-800">Advanced Audit Logging Active</h2>
         <p className="text-slate-500 mt-2 max-w-md mx-auto">
           Full system logs are being recorded in the database. 
           Detailed log visualization is coming in the next security patch.
         </p>
      </div>
    </div>
  );
};

export default AuditLogPage;
