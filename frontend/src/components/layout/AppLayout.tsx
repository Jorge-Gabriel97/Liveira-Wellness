import {Outlet} from 'react-router-dom';
import {Activity, ShieldCheck} from 'lucide-react';
import {Sidebar} from './Sidebar';
import {useAuth} from '../../contexts/AuthContext';

export function AppLayout() {
    const {user} = useAuth();

    return (
        <div className="relative flex min-h-screen bg-[#0A0F12] text-[#F8FAFC] overflow-x-hidden">
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,0.09),transparent_48%),radial-gradient(ellipse_at_bottom_left,rgba(20,184,166,0.07),transparent_48%)]"
            />

            <div className="relative z-10 flex w-full">
                <Sidebar/>

                <div className="flex flex-1 flex-col min-w-0">
                    {/* Topbar estilo Health-Tech Hub */}
                    <header
                        className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-teal-500/15 bg-[#0F171C]/90 px-6 lg:px-8 backdrop-blur-md">
                        <div className="flex items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-widest text-teal-400">
                Livera Movement
              </span>
                            <span className="text-slate-600">//</span>
                            <span className="text-xs font-medium text-slate-300">
                {user?.role === 'ADMIN' ? 'Central Administrativa' : 'Health Tech Hub'}
              </span>
                        </div>

                        <div className="flex items-center gap-3">
                            <div
                                className="hidden sm:flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
                                <Activity className="h-3.5 w-3.5"/>
                                <span>Sistema online</span>
                            </div>
                            <div
                                className="flex items-center gap-1.5 rounded-full border border-teal-500/20 bg-[#131E24] px-3 py-1 text-xs text-slate-300">
                                <ShieldCheck className="h-3.5 w-3.5 text-teal-400"/>
                                <span className="uppercase tracking-wider">{user?.role}</span>
                            </div>
                        </div>
                    </header>

                    <main className="flex-1 p-6 lg:p-8 min-w-0">
                        <div className="mx-auto w-full max-w-[1440px]">
                            <Outlet/>
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
}
