import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/store/auth-context';
import MainLayout from '@/layout/MainLayout';

const ProtectedRoute: React.FC = () => {
  const { token, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-healthcare-200 border-t-healthcare-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold animate-pulse">Initializing MediReview...</p>
        </div>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  );
};

export default ProtectedRoute;
