import {useEffect, useState, type FormEvent} from 'react';
import {
    CheckCircle2,
    ClipboardCheck,
    MessageSquarePlus,
    Moon,
    Scale,
    Send,
    X,
    Zap,
} from 'lucide-react';
import {ProgressPhotosSection} from '../../components/member/ProgressPhotosSection.tsx';
import {adminService} from '../../services/adminService';
import type {AdminCheckinItemResponse} from '../../types/admin';

const INPUT_CLASS =
    'w-full rounded-xl border border-teal-500/20 bg-[#0A0F12]/90 px-3 py-2 text-sm text-[#F8FAFC] placeholder-slate-500 transition-colors focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20';

export function AdminCheckinsPage() {
    const [checkins, setCheckins] = useState<AdminCheckinItemResponse[]>([]);
    const [onlyPending, setOnlyPending] = useState(true);
    const [loading, setLoading] = useState(true);
    const [feedbackBanner, setFeedbackBanner] = useState<{
        type: 'success' | 'error';
        message: string;
    } | null>(null);

    // Modal de Feedback
    const [selectedCheckin, setSelectedCheckin] = useState<AdminCheckinItemResponse | null>(null);
    const [adminFeedback, setAdminFeedback] = useState('');
    const [submitting, setSubmitting] = useState(false);

    async function fetchCheckins(pendingFilter = onlyPending) {
        setLoading(true);
        try {
            const data = await adminService.listCheckins(pendingFilter);
            setCheckins(data);
        } catch {
            setFeedbackBanner({type: 'error', message: 'Erro ao carregar os check-ins semanais.'});
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchCheckins(onlyPending);
    }, [onlyPending]);

    function openFeedbackModal(item: AdminCheckinItemResponse) {
        setFeedbackBanner(null);
        setSelectedCheckin(item);
        setAdminFeedback(item.adminFeedback ?? '');
    }

    async function handleSubmitFeedback(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!selectedCheckin || !adminFeedback.trim()) return;

        setSubmitting(true);
        setFeedbackBanner(null);
        try {
            await adminService.respondCheckinFeedback(selectedCheckin.id, {
                adminFeedback: adminFeedback.trim(),
            });
            setSelectedCheckin(null);
            setFeedbackBanner({
                type: 'success',
                message: `Feedback da Semana ${selectedCheckin.weekNumber} enviado para ${selectedCheckin.memberName}!`,
            });
            await fetchCheckins();
        } catch {
            setFeedbackBanner({
                type: 'error',
                message: 'Não foi possível salvar o feedback. Tente novamente.',
            });
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-teal-400">
                        Livera Movement // Admin
                    </span>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#F8FAFC]">
                        Check-ins Semanais
                    </h1>
                    <p className="mt-1 text-sm text-slate-400">
                        Acompanhamento de métricas e envio de orientações personalizadas ({checkins.length})
                    </p>
                </div>

                <label
                    className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-teal-500/20 bg-[#131E24] px-3.5 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-teal-400/40">
                    <input
                        type="checkbox"
                        checked={onlyPending}
                        onChange={(e) => setOnlyPending(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-600 bg-[#0A0F12] text-emerald-500 focus:ring-emerald-500"
                    />
                    Apenas pendentes de resposta
                </label>
            </div>

            {feedbackBanner && (
                <div
                    className={`rounded-xl border px-4 py-3 text-sm ${
                        feedbackBanner.type === 'success'
                            ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-200'
                            : 'border-rose-500/30 bg-rose-500/15 text-rose-200'
                    }`}
                >
                    {feedbackBanner.message}
                </div>
            )}

            {loading ? (
                <div
                    className="rounded-2xl border border-teal-500/15 bg-[#131E24] p-8 text-center text-sm text-slate-400">
                    Carregando check-ins...
                </div>
            ) : checkins.length === 0 ? (
                <div
                    className="rounded-2xl border border-teal-500/15 bg-[#131E24] p-8 text-center text-sm text-slate-400">
                    {onlyPending
                        ? 'Nenhum check-in pendente de resposta no momento.'
                        : 'Nenhum check-in registrado ainda.'}
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {checkins.map((item) => (
                        <div
                            key={item.id}
                            className="flex flex-col justify-between rounded-2xl border border-teal-500/15 bg-[#131E24] p-5 transition-colors hover:border-teal-500/30"
                        >
                            <div className="space-y-4">
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span
                                                className="rounded-md border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-xs font-bold text-emerald-300">
                                                Semana {item.weekNumber}
                                            </span>
                                            <span
                                                className="rounded-md border border-teal-500/20 bg-[#0F171C] px-2 py-0.5 text-xs font-medium text-teal-300">
                                                {item.approvedPlan}
                                            </span>
                                        </div>
                                        <h3 className="mt-1.5 text-base font-bold text-[#F8FAFC]">
                                            {item.memberName}
                                        </h3>
                                        <p className="text-xs text-slate-400">
                                            {item.memberEmail} • Enviado em{' '}
                                            {new Date(item.createdAt).toLocaleDateString('pt-BR')}
                                        </p>
                                    </div>

                                    {item.adminFeedback ? (
                                        <span
                                            className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                                            <CheckCircle2 className="h-3.5 w-3.5"/> Respondido
                                        </span>
                                    ) : (
                                        <span
                                            className="rounded-full border border-amber-500/30 bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                                            Pendente
                                        </span>
                                    )}
                                </div>

                                {/* Indicadores */}
                                <div
                                    className="grid grid-cols-4 gap-2 rounded-xl border border-white/5 bg-[#0F171C] p-3 text-center">
                                    <div>
                                        <span
                                            className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
                                            <Scale className="h-3 w-3 text-teal-400"/> Peso
                                        </span>
                                        <p className="mt-0.5 text-sm font-bold text-[#F8FAFC]">
                                            {item.weightKg != null ? `${item.weightKg} kg` : '-'}
                                        </p>
                                    </div>
                                    <div>
                                        <span
                                            className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
                                            <Zap className="h-3 w-3 text-amber-400"/> Energia
                                        </span>
                                        <p className="mt-0.5 text-sm font-bold text-[#F8FAFC]">
                                            {item.energyLevel}/10
                                        </p>
                                    </div>
                                    <div>
                                        <span
                                            className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
                                            <Moon className="h-3 w-3 text-cyan-400"/> Sono
                                        </span>
                                        <p className="mt-0.5 text-sm font-bold text-[#F8FAFC]">
                                            {item.sleepQuality}/10
                                        </p>
                                    </div>
                                    <div>
                                        <span
                                            className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
                                            <ClipboardCheck className="h-3 w-3 text-emerald-400"/> Adesão
                                        </span>
                                        <p className="mt-0.5 text-sm font-bold text-emerald-400">
                                            {item.planAdherencePct}%
                                        </p>
                                    </div>
                                </div>

                                {item.clientNotes && (
                                    <div
                                        className="rounded-xl border border-white/5 bg-[#0F171C]/80 p-3 text-xs text-slate-300">
                                        <span className="font-semibold text-[#F8FAFC]">
                                            Relato do membro:{' '}
                                        </span>
                                        {item.clientNotes}
                                    </div>
                                )}

                                {item.adminFeedback && (
                                    <div
                                        className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs text-slate-200">
                                        <span className="font-semibold text-emerald-300">
                                            Seu feedback:{' '}
                                        </span>
                                        {item.adminFeedback}
                                    </div>
                                )}
                            </div>

                            <div className="mt-4 pt-2">
                                <button
                                    type="button"
                                    onClick={() => openFeedbackModal(item)}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500 hover:text-slate-950"
                                >
                                    <MessageSquarePlus className="h-4 w-4"/>
                                    {item.adminFeedback ? 'Editar Feedback' : 'Responder Check-in'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal de Resposta */}
            {selectedCheckin && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
                    <div
                        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-teal-500/25 bg-[#0F171C] p-6 shadow-2xl">
                        <div className="mb-4 flex items-center justify-between border-b border-teal-500/15 pb-3">
                            <div>
                                <h3 className="text-base font-bold text-[#F8FAFC]">
                                    Feedback — Semana {selectedCheckin.weekNumber}
                                </h3>
                                <p className="text-xs text-slate-400">{selectedCheckin.memberName}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedCheckin(null)}
                                className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-[#F8FAFC]"
                            >
                                <X className="h-5 w-5"/>
                            </button>
                        </div>

                        <div className="space-y-5">
                            <ProgressPhotosSection subscriptionId={selectedCheckin.subscriptionId}/>

                            <form onSubmit={handleSubmitFeedback} className="space-y-4">
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-300">
                                        Orientações e Ajustes do Especialista
                                    </label>
                                    <textarea
                                        rows={5}
                                        required
                                        maxLength={3000}
                                        placeholder="Escreva sua análise sobre peso, energia, sono e próximos ajustes..."
                                        value={adminFeedback}
                                        onChange={(e) => setAdminFeedback(e.target.value)}
                                        className={INPUT_CLASS}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400 disabled:opacity-60"
                                >
                                    <Send className="h-4 w-4"/>
                                    {submitting ? 'Enviando...' : 'Salvar e Enviar Feedback'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
