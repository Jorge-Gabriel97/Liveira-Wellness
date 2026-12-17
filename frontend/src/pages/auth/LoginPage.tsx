import {useState, type FormEvent} from 'react';
import {useNavigate} from 'react-router-dom';
import liveraLogo from '../../assets/Livera.svg';
import {useAuth} from '../../contexts/AuthContext';

export function LoginPage() {
    const {login} = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('jorge@livera.com');
    const [password, setPassword] = useState('Admin@123');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const loggedUser = await login({email, password});
            navigate(loggedUser.role === 'ADMIN' ? '/admin/audit-logs' : '/app', {replace: true});
        } catch {
            setError('Credenciais inválidas ou servidor indisponível.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div
            className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0A0F12] px-4 text-[#F8FAFC]">
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.12),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(20,184,166,0.08),transparent_50%)]"
            />

            <div
                className="relative z-10 w-full max-w-md rounded-2xl border border-teal-500/20 bg-[#0F171C]/95 p-8 shadow-2xl">
                <div className="mb-6 flex flex-col items-center text-center">
                    <img
                        src={liveraLogo}
                        alt="Livera Movement"
                        className="mb-4 h-12 w-auto object-contain"
                    />
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-teal-400">
            Health-Tech Portal
          </span>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#F8FAFC]">
                        Livera Movement
                    </h1>
                    <p className="mt-1 text-sm text-slate-400">Acesse sua conta para continuar</p>
                </div>

                {error && (
                    <div
                        className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/15 px-4 py-3 text-sm text-rose-200">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-300">E-mail</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-xl border border-teal-500/20 bg-[#131E24] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-slate-500 transition-colors focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-300">Senha</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full rounded-xl border border-teal-500/20 bg-[#131E24] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-slate-500 transition-colors focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400 disabled:opacity-60"
                    >
                        {loading ? 'Entrando...' : 'Entrar'}
                    </button>
                </form>
            </div>
        </div>
    );
}
