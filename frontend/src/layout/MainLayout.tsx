import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Briefcase, 
  Users, 
  History, 
  FileText, 
  LogOut,
  Bell

} from 'lucide-react';
import { useAuth } from '@/store/auth-context';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const SidebarItem = ({ to, icon: Icon, label, active }: { to: string, icon: any, label: string, active?: boolean }) => (
  <Link
    to={to}
    className={cn(
      "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
      active 
        ? "bg-healthcare-600 text-white shadow-lg" 
        : "text-slate-600 hover:bg-healthcare-50 hover:text-healthcare-600"
    )}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </Link>
);

const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const menuItems = [
    { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard", roles: ["ADMIN", "SUPERVISOR", "REVIEWER", "AUDITOR"] },
    { to: "/cases", icon: Briefcase, label: "Cases", roles: ["ADMIN", "SUPERVISOR", "REVIEWER", "AUDITOR"] },
    { to: "/users", icon: Users, label: "Users", roles: ["ADMIN"] },
    { to: "/audit", icon: History, label: "Audit Logs", roles: ["ADMIN", "SUPERVISOR", "AUDITOR"] },
    { to: "/reports", icon: FileText, label: "Reports", roles: ["ADMIN", "SUPERVISOR", "AUDITOR"] },
  ].filter(item => user && item.roles.includes(user.role));

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col p-4 fixed h-full">
        <div className="mb-8 px-4 flex items-center gap-2">
          <div className="w-8 h-8 bg-healthcare-600 rounded-lg flex items-center justify-center text-white font-bold">M</div>
          <h1 className="text-xl font-bold text-slate-800">MediReview</h1>
        </div>
        
        <nav className="flex-1 flex flex-col gap-1">
          {menuItems.map(item => (
            <SidebarItem 
              key={item.to} 
              to={item.to} 
              icon={item.icon} 
              label={item.label} 
              active={location.pathname.startsWith(item.to)}
            />
          ))}
        </nav>

        <div className="mt-auto border-t border-slate-100 pt-4">
          <button 
            onClick={logout}
            className="flex items-center gap-3 px-4 py-3 w-full text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
          <h2 className="text-lg font-semibold text-slate-700 uppercase tracking-wider">
            {location.pathname.split('/')[1] || 'Dashboard'}
          </h2>
          
          <div className="flex items-center gap-6">
            <button className="text-slate-400 hover:text-healthcare-600 relative">
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            
            <div className="flex items-center gap-3 border-l pl-6 border-slate-200">
              <div className="text-right">
                <p className="text-sm font-bold text-slate-800 leading-tight">{user?.full_name}</p>
                <p className="text-xs font-semibold text-healthcare-600 uppercase">{user?.role}</p>
              </div>
              <div className="w-10 h-10 bg-healthcare-100 rounded-full flex items-center justify-center text-healthcare-700 font-bold">
                {user?.full_name?.[0]}
              </div>
            </div>
          </div>
        </header>

        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default MainLayout;
