import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  UserPlus, 
  Mail, 
  Shield, 
  Activity,
  MoreHorizontal
} from 'lucide-react';
import client from '@/api/client';

const UserManagementPage: React.FC = () => {
  const { data: users, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const res = await client.get('/users');
      return res.data;
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Access Control</h1>
          <p className="text-slate-500 font-medium">Manage system users and role permissions</p>
        </div>
        <button className="bg-healthcare-600 hover:bg-healthcare-700 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-healthcare-100 flex items-center gap-2 transition-all">
          <UserPlus size={20} />
          Create User
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-50 uppercase text-[10px] font-black tracking-widest text-slate-400">
              <th className="px-6 py-5">User</th>
              <th className="px-6 py-5">Role</th>
              <th className="px-6 py-5">Status</th>
              <th className="px-6 py-5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {isLoading ? (
               <tr><td colSpan={4} className="p-10 text-center animate-pulse font-bold text-slate-400">Loading directory...</td></tr>
            ) : users?.map((user: any) => (
              <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-healthcare-50 text-healthcare-600 flex items-center justify-center font-black">
                      {user.full_name[0]}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{user.full_name}</p>
                      <p className="text-xs font-medium text-slate-400">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-[10px] font-black uppercase">
                    <Shield size={12} />
                    {user.role}
                  </span>
                </td>
                <td className="px-6 py-5">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                    <Activity size={14} />
                    Active
                  </span>
                </td>
                <td className="px-6 py-5">
                  <button className="text-slate-300 hover:text-slate-600">
                    <MoreHorizontal size={20} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserManagementPage;
