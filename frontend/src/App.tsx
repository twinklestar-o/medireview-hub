import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './store/auth-context'
import LoginPage from './pages/LoginPage'
import ProtectedRoute from './components/ProtectedRoute'
import DashboardPage from './pages/DashboardPage'
import CaseListPage from './pages/CaseListPage'
import CaseDetailPage from './pages/CaseDetailPage'
import UserManagementPage from './pages/UserManagementPage'
import AuditLogPage from './pages/AuditLogPage'



function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/cases" element={<CaseListPage />} />
          <Route path="/cases/:id" element={<CaseDetailPage />} />

          <Route path="/users" element={<div>Users Placeholder</div>} />
          <Route path="/audit" element={<div>Audit Placeholder</div>} />
          <Route path="/reports" element={<div>Reports Placeholder</div>} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Route>
        
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  )
}


export default App

