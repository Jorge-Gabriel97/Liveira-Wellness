import {NavLink} from 'react-router-dom';
import {
    CalendarDays,
    ClipboardCheck,
    ClipboardList,
    LogOut,
    ShieldCheck,
    Users,
} from 'lucide-react';
import {LiveiraBrandMark} from './LiveiraBrandMark.tsx';
import {useAuth} from '../../contexts/AuthContext';

export function Sidebar() {
    const {user, logout} = useAuth();

    const linkClass = ({isActive}: { isActive: boolean }) =>
        `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
            isActive
                ? 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.12)]'
                : 'border border-transparent text-slate-400 hover:bg-white/5 hover:text-[#F8FAFC]'
        }`;

    return (
        <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-teal-500/15 bg-[#0F171C]">
            <div className="flex h-16 items-center border-b border-teal-500/15 bg-[#0A0F12]/50 px-5">
                <LiveiraBrandMark/>
            </div>

            <nav className="flex-1 space-y-1.5 overflow-y-auto p-4">
                <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                    {user?.role === 'ADMIN' ? 'Administração' : 'Navegação'}
                </p>

                {user?.role === 'MEMBER' && (
                    <NavLink to="/app" end className={linkClass}>
                        <ClipboardList className="h-4 w-4"/>
                        Minha Assinatura
                    </NavLink>
                )}

                {user?.role === 'ADMIN' && (
                    <>
                        <NavLink to="/admin/subscriptions" className={linkClass}>
                            <Users className="h-4 w-4"/>
                            Assinaturas
                        </NavLink>
                        <NavLink to="/admin/consultations" className={linkClass}>
                            <CalendarDays className="h-4 w-4"/>
                            Horários de Avaliação
                        </NavLink>
                        <NavLink to="/admin/checkins" className={linkClass}>
                            <ClipboardCheck className="h-4 w-4"/>
                            Check-ins Semanais
                        </NavLink>
                        <NavLink to="/admin/audit-logs" className={linkClass}>
                            <ShieldCheck className="h-4 w-4"/>
                            Trilha de Auditoria
                        </NavLink>
                    </>
                )}
            </nav>

            <div className="border-t border-teal-500/15 p-4">
                <div className="mb-3 rounded-xl border border-white/5 bg-[#131E24] px-3 py-2.5">
                    <p className="truncate text-sm font-medium text-[#F8FAFC]">
                        {user?.email}
                    </p>
                    <span
                        className="mt-1 inline-block rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
            {user?.role}
          </span>
                </div>
                <button
                    onClick={logout}
                    className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium text-rose-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
                >
                    <LogOut className="h-4 w-4"/>
                    Sair
                </button>
            </div>
        </aside>
    );
}
