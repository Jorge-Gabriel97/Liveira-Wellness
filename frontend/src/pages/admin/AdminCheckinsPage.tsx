import { useEffect, useState, type FormEvent } from 'react';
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
import { ProgressPhotosSection } from "../../components/member/ProgressPhotosSection.tsx";
import { adminService } from '../../services/adminService';
import type { AdminCheckinItemResponse } from '../../types/admin';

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
            setFeedbackBanner({ type: 'error', message: 'Erro ao carregar os check-ins semanais.' });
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
                    <h1 className="text-2xl font-bold text-slate-900">Check-ins Semanais</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Acompanhamento de métricas e envio de orientações personalizadas ({checkins.length})
                    </p>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm">
                    <input
                        type="checkbox"
                        checked={onlyPending}
                        onChange={(e) => setOnlyPending(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    Apenas pendentes de resposta
                </label>
            </div>

            {feedbackBanner && (
                <div
                    className={`rounded-lg border px-4 py-3 text-sm ${
                        feedbackBanner.type === 'success'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border-rose-200 bg-rose-50 text-rose-700'
                    }`}
                >
                    {feedbackBanner.message}
                </div>
            )}

            {loading ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                    Carregando check-ins...
                </div>
            ) : checkins.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                    {onlyPending
                        ? 'Nenhum check-in pendente de resposta no momento.'
                        : 'Nenhum check-in registrado ainda.'}
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {checkins.map((item) => (
                        <div
                            key={item.id}
                            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                        >
                            <div className="space-y-4">
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">
                                                Semana {item.weekNumber}
                                            </span>
                                            <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                                                {item.approvedPlan}
                                            </span>
                                        </div>
                                        <h3 className="mt-1.5 text-base font-bold text-slate-900">{item.memberName}</h3>
                                        <p className="text-xs text-slate-500">
                                            {item.memberEmail} • Enviado em{' '}
                                            {new Date(item.createdAt).toLocaleDateString('pt-BR')}
                                        </p>
                                    </div>

                                    {item.adminFeedback ? (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                                            <CheckCircle2 className="h-3.5 w-3.5" /> Respondido
                                        </span>
                                    ) : (
                                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                                            Pendente
                                        </span>
                                    )}
                                </div>

                                {/* Indicadores */}
                                <div className="grid grid-cols-4 gap-2 rounded-xl bg-slate-50 p-3 text-center">
                                    <div>
                                        <span className="flex items-center justify-center gap-1 text-[11px] text-slate-500">
                                            <Scale className="h-3 w-3" /> Peso
                                        </span>
                                        <p className="mt-0.5 text-sm font-bold text-slate-900">
                                            {item.weightKg != null ? `${item.weightKg} kg` : '-'}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="flex items-center justify-center gap-1 text-[11px] text-slate-500">
                                            <Zap className="h-3 w-3 text-amber-500" /> Energia
                                        </span>
                                        <p className="mt-0.5 text-sm font-bold text-slate-900">{item.energyLevel}/10</p>
                                    </div>
                                    <div>
                                        <span className="flex items-center justify-center gap-1 text-[11px] text-slate-500">
                                            <Moon className="h-3 w-3 text-indigo-500" /> Sono
                                        </span>
                                        <p className="mt-0.5 text-sm font-bold text-slate-900">{item.sleepQuality}/10</p>
                                    </div>
                                    <div>
                                        <span className="flex items-center justify-center gap-1 text-[11px] text-slate-500">
                                            <ClipboardCheck className="h-3 w-3 text-emerald-600" /> Adesão
                                        </span>
                                        <p className="mt-0.5 text-sm font-bold text-emerald-700">
                                            {item.planAdherencePct}%
                                        </p>
                                    </div>
                                </div>

                                {item.clientNotes && (
                                    <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3 text-xs text-slate-700">
                                        <span className="font-semibold text-slate-900">Relato do membro: </span>
                                        {item.clientNotes}
                                    </div>
                                )}

                                {item.adminFeedback && (
                                    <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 text-xs text-emerald-950">
                                        <span className="font-semibold text-emerald-800">Seu feedback: </span>
                                        {item.adminFeedback}
                                    </div>
                                )}
                            </div>

                            <div className="mt-4 pt-2">
                                <button
                                    type="button"
                                    onClick={() => openFeedbackModal(item)}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                                >
                                    <MessageSquarePlus className="h-4 w-4" />
                                    {item.adminFeedback ? 'Editar Feedback' : 'Responder Check-in'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal de Resposta */}
            {selectedCheckin && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                            <div>
                                <h3 className="text-base font-bold text-slate-900">
                                    Feedback — Semana {selectedCheckin.weekNumber}
                                </h3>
                                <p className="text-xs text-slate-500">{selectedCheckin.memberName}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedCheckin(null)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="space-y-5">
                            <ProgressPhotosSection subscriptionId={selectedCheckin.subscriptionId} />

                            <form onSubmit={handleSubmitFeedback} className="space-y-4">
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Orientações e Ajustes do Especialista
                                    </label>
                                    <textarea
                                        rows={5}
                                        required
                                        maxLength={3000}
                                        placeholder="Escreva sua análise sobre peso, energia, sono e próximos ajustes..."
                                        value={adminFeedback}
                                        onChange={(e) => setAdminFeedback(e.target.value)}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                                >
                                    <Send className="h-4 w-4" />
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
