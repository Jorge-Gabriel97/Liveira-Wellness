import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/routing/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage } from './pages/auth/LoginPage';
import { MemberDashboardPage } from './pages/member/MemberDashboardPage';
import { AdminAuditLogsPage } from './pages/admin/AdminAuditLogsPage';
import { AdminCheckinsPage } from './pages/admin/AdminCheckinsPage';
import { AdminConsultationsPage } from './pages/admin/AdminConsultationsPage';
import { AdminSubscriptionsPage } from './pages/admin/AdminSubscriptionsPage';

export function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<LoginPage />} />

                    <Route element={<ProtectedRoute allowedRoles={['MEMBER']} />}>
                        <Route element={<AppLayout />}>
                            <Route path="/app" element={<MemberDashboardPage />} />
                        </Route>
                    </Route>

                    <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                        <Route element={<AppLayout />}>
                            <Route path="/admin/subscriptions" element={<AdminSubscriptionsPage />} />
                            <Route path="/admin/consultations" element={<AdminConsultationsPage />} />
                            <Route path="/admin/checkins" element={<AdminCheckinsPage />} />
                            <Route path="/admin/audit-logs" element={<AdminAuditLogsPage />} />
                        </Route>
                    </Route>

                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
