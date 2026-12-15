import { NavLink } from 'react-router-dom';
import {
    Activity,
    CalendarDays,
    ClipboardCheck,
    ClipboardList,
    LogOut,
    ShieldCheck,
    Users,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export function Sidebar() {
    const { user, logout } = useAuth();

    const linkClass = ({ isActive }: { isActive: boolean }) =>
        `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
            isActive
                ? 'bg-emerald-600 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        }`;

    return (
        <aside className="flex w-64 flex-col border-r border-slate-200 bg-white">
            <div className="flex h-16 items-center gap-2.5 border-b border-slate-200 px-6">
                <Activity className="h-6 w-6 text-emerald-600" />
                <span className="text-lg font-bold tracking-tight text-slate-900">
          Livera Wellness
        </span>
            </div>

            <nav className="flex-1 space-y-1 p-4">
                {user?.role === 'MEMBER' && (
                    <NavLink to="/app" end className={linkClass}>
                        <ClipboardList className="h-4 w-4" />
                        Minha Assinatura
                    </NavLink>
                )}

                {user?.role === 'ADMIN' && (
                    <>
                        <NavLink to="/admin/subscriptions" className={linkClass}>
                            <Users className="h-4 w-4" />
                            Assinaturas
                        </NavLink>
                        <NavLink to="/admin/consultations" className={linkClass}>
                            <CalendarDays className="h-4 w-4" />
                            Horários de Avaliação
                        </NavLink>
                        <NavLink to="/admin/checkins" className={linkClass}>
                            <ClipboardCheck className="h-4 w-4" />
                            Check-ins Semanais
                        </NavLink>
                        <NavLink to="/admin/audit-logs" className={linkClass}>
                            <ShieldCheck className="h-4 w-4" />
                            Trilha de Auditoria
                        </NavLink>
                    </>
                )}
            </nav>

            <div className="border-t border-slate-200 p-4">
                <div className="mb-3 px-2">
                    <p className="truncate text-sm font-medium text-slate-900">{user?.email}</p>
                    <span className="inline-block rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
            {user?.role}
          </span>
                </div>
                <button
                    onClick={logout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                >
                    <LogOut className="h-4 w-4" />
                    Sair
                </button>
            </div>
        </aside>
    );
}
