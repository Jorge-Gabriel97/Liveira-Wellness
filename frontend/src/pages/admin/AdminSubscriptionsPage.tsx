import { useEffect, useState, type FormEvent } from 'react';
import {
    CheckCircle2,
    CreditCard,
    Filter,
    PackageCheck,
    Phone,
    X,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import type {
    AdminSubscriptionItemResponse,
    SubscriptionStatus,
} from '../../types/admin';

const STATUS_LABELS: Record<SubscriptionStatus, { label: string; badge: string }> = {
    PENDING_BOOKING: {
        label: 'Aguardando Agendamento',
        badge: 'bg-slate-100 text-slate-700',
    },
    PENDING_ASSESSMENT: {
        label: 'Aguardando Avaliação',
        badge: 'bg-amber-100 text-amber-800',
    },
    APPROVED_AWAITING_PAYMENT: {
        label: 'Aguardando Pagamento',
        badge: 'bg-blue-100 text-blue-800',
    },
    PAID_AWAITING_KIT: {
        label: 'Pago / Envio de Kit',
        badge: 'bg-indigo-100 text-indigo-800',
    },
    ACTIVE: {
        label: 'Ativa',
        badge: 'bg-emerald-100 text-emerald-800',
    },
    EXPIRED: {
        label: 'Expirada',
        badge: 'bg-orange-100 text-orange-800',
    },
    CANCELLED: {
        label: 'Cancelada',
        badge: 'bg-rose-100 text-rose-800',
    },
};

export function AdminSubscriptionsPage() {
    const [items, setItems] = useState<AdminSubscriptionItemResponse[]>([]);
    const [statusFilter, setStatusFilter] = useState<SubscriptionStatus | ''>('');
    const [loading, setLoading] = useState(true);
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    // Modal de Aprovação
    const [approvingItem, setApprovingItem] = useState<AdminSubscriptionItemResponse | null>(null);
    const [approvedPlan, setApprovedPlan] = useState('');
    const [approvedPriceBrl, setApprovedPriceBrl] = useState('297.00');
    const [paymentLink, setPaymentLink] = useState('');
    const [adminNotes, setAdminNotes] = useState('');
    const [submittingApprove, setSubmittingApprove] = useState(false);

    // Modal de Ativação
    const [activatingItem, setActivatingItem] = useState<AdminSubscriptionItemResponse | null>(null);
    const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [durationDays, setDurationDays] = useState(90);
    const [kitTrackingCode, setKitTrackingCode] = useState('');
    const [submittingActivate, setSubmittingActivate] = useState(false);

    async function fetchSubscriptions(selectedStatus: SubscriptionStatus | '' = statusFilter) {
        setLoading(true);
        try {
            const data = await adminService.listSubscriptions(selectedStatus || undefined);
            setItems(data);
        } catch {
            setFeedback({ type: 'error', message: 'Erro ao carregar a fila de assinaturas.' });
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchSubscriptions(statusFilter);
    }, [statusFilter]);

    function openApproveModal(item: AdminSubscriptionItemResponse) {
        setFeedback(null);
        setApprovingItem(item);
        setApprovedPlan(item.approvedPlan || item.selectedPlan);
        setApprovedPriceBrl(item.approvedPriceBrl ? String(item.approvedPriceBrl) : '297.00');
        setPaymentLink('');
        setAdminNotes('');
    }

    async function handleApproveSubmit(e: FormEvent) {
        e.preventDefault();
        if (!approvingItem) return;

        setSubmittingApprove(true);
        setFeedback(null);
        try {
            await adminService.approveSubscription(approvingItem.subscriptionId, {
                approvedPlan: approvedPlan.trim().toUpperCase(),
                approvedPriceBrl: Number(approvedPriceBrl),
                paymentLink: paymentLink.trim(),
                adminNotes: adminNotes.trim() || undefined,
            });
            setApprovingItem(null);
            setFeedback({
                type: 'success',
                message: `Assinatura de ${approvingItem.fullName} aprovada e link de pagamento liberado!`,
            });
            await fetchSubscriptions();
        } catch (err: unknown) {
            const msg =
                (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
                'Não foi possível aprovar a assinatura. Verifique os campos e o enum ProgramPlan.';
            setFeedback({ type: 'error', message: msg });
        } finally {
            setSubmittingApprove(false);
        }
    }

    function openActivateModal(item: AdminSubscriptionItemResponse) {
        setFeedback(null);
        setActivatingItem(item);
        setStartDate(new Date().toISOString().slice(0, 10));
        setDurationDays(90);
        setKitTrackingCode('');
    }

    async function handleActivateSubmit(e: FormEvent) {
        e.preventDefault();
        if (!activatingItem) return;

        setSubmittingActivate(true);
        setFeedback(null);
        try {
            await adminService.activateSubscription(activatingItem.subscriptionId, {
                startDate,
                durationDays: Number(durationDays),
                kitTrackingCode: kitTrackingCode.trim() || undefined,
            });
            setActivatingItem(null);
            setFeedback({
                type: 'success',
                message: `Assinatura de ${activatingItem.fullName} ativada com sucesso!`,
            });
            await fetchSubscriptions();
        } catch (err: unknown) {
            const msg =
                (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
                'Não foi possível ativar a assinatura.';
            setFeedback({ type: 'error', message: msg });
        } finally {
            setSubmittingActivate(false);
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Fila de Assinaturas</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Aprovação pós-avaliação, liberação de checkout e ativação de planos ({items.length})
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-slate-400" />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as SubscriptionStatus | '')}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    >
                        <option value="">Todos os status</option>
                        {Object.entries(STATUS_LABELS).map(([key, cfg]) => (
                            <option key={key} value={key}>
                                {cfg.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {feedback && (
                <div
                    className={`rounded-lg border px-4 py-3 text-sm ${
                        feedback.type === 'success'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border-rose-200 bg-rose-50 text-rose-700'
                    }`}
                >
                    {feedback.message}
                </div>
            )}

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                {loading ? (
                    <div className="p-8 text-center text-sm text-slate-500">Carregando assinaturas...</div>
                ) : items.length === 0 ? (
                    <div className="p-8 text-center text-sm text-slate-500">
                        Nenhuma assinatura encontrada para o filtro selecionado.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Membro</th>
                                <th className="px-4 py-3">Plano Solicitado / Aprovado</th>
                                <th className="px-4 py-3">Valor (R$)</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Cadastro</th>
                                <th className="px-4 py-3 text-right">Ações</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                            {items.map((item) => {
                                const statusMeta = STATUS_LABELS[item.status] ?? {
                                    label: item.status,
                                    badge: 'bg-slate-100 text-slate-700',
                                };

                                return (
                                    <tr key={item.subscriptionId} className="hover:bg-slate-50">
                                        <td className="px-4 py-3.5">
                                            <p className="font-medium text-slate-900">{item.fullName}</p>
                                            <p className="text-xs text-slate-500">{item.email}</p>
                                            {item.phoneWhatsapp && (
                                                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                                                    <Phone className="h-3 w-3 text-emerald-600" />
                                                    {item.phoneWhatsapp}
                                                </p>
                                            )}
                                        </td>

                                        <td className="px-4 py-3.5">
                                            <span className="font-medium text-slate-800">{item.selectedPlan}</span>
                                            {item.approvedPlan && item.approvedPlan !== item.selectedPlan && (
                                                <span className="ml-1.5 rounded bg-emerald-50 px-1.5 py-0.5 text-xs font-semibold text-emerald-700">
                            → {item.approvedPlan}
                          </span>
                                            )}
                                        </td>

                                        <td className="px-4 py-3.5 font-medium text-slate-700">
                                            {item.approvedPriceBrl != null
                                                ? item.approvedPriceBrl.toLocaleString('pt-BR', {
                                                    style: 'currency',
                                                    currency: 'BRL',
                                                })
                                                : '-'}
                                        </td>

                                        <td className="px-4 py-3.5">
                        <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusMeta.badge}`}
                        >
                          {statusMeta.label}
                        </span>
                                        </td>

                                        <td className="px-4 py-3.5 text-slate-500">
                                            {new Date(item.createdAt).toLocaleDateString('pt-BR')}
                                        </td>

                                        <td className="px-4 py-3.5 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                {(item.status === 'PENDING_BOOKING' ||
                                                    item.status === 'PENDING_ASSESSMENT') && (
                                                    <button
                                                        onClick={() => openApproveModal(item)}
                                                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                                                    >
                                                        <CreditCard className="h-3.5 w-3.5" />
                                                        Aprovar Plano
                                                    </button>
                                                )}

                                                {(item.status === 'APPROVED_AWAITING_PAYMENT' ||
                                                    item.status === 'PAID_AWAITING_KIT') && (
                                                    <button
                                                        onClick={() => openActivateModal(item)}
                                                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                                                    >
                                                        <PackageCheck className="h-3.5 w-3.5" />
                                                        Ativar Plano
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal 1: Aprovar Pós-Avaliação */}
            {approvingItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                            <div>
                                <h3 className="text-base font-bold text-slate-900">Aprovar Assinatura</h3>
                                <p className="text-xs text-slate-500">{approvingItem.fullName}</p>
                            </div>
                            <button
                                onClick={() => setApprovingItem(null)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleApproveSubmit} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Plano Aprovado (ProgramPlan)
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={approvedPlan}
                                    onChange={(e) => setApprovedPlan(e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                                <p className="mt-1 text-xs text-slate-400">
                                    Plano solicitado pelo cliente: {approvingItem.selectedPlan}
                                </p>
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Valor Aprovado (R$)
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    required
                                    value={approvedPriceBrl}
                                    onChange={(e) => setApprovedPriceBrl(e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Link de Pagamento
                                </label>
                                <input
                                    type="url"
                                    required
                                    maxLength={500}
                                    placeholder="https://pay.liverawellness.com/..."
                                    value={paymentLink}
                                    onChange={(e) => setPaymentLink(e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Observações Internas <span className="text-slate-400">(opcional)</span>
                                </label>
                                <textarea
                                    rows={3}
                                    maxLength={1000}
                                    value={adminNotes}
                                    onChange={(e) => setAdminNotes(e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={submittingApprove}
                                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                            >
                                <CheckCircle2 className="h-4 w-4" />
                                {submittingApprove ? 'Aprovando...' : 'Confirmar Aprovação'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal 2: Confirmar Pagamento e Ativar */}
            {activatingItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                            <div>
                                <h3 className="text-base font-bold text-slate-900">Ativar Assinatura</h3>
                                <p className="text-xs text-slate-500">{activatingItem.fullName}</p>
                            </div>
                            <button
                                onClick={() => setActivatingItem(null)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleActivateSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Data de Início
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-700">
                                        Duração (dias)
                                    </label>
                                    <input
                                        type="number"
                                        min={1}
                                        required
                                        value={durationDays}
                                        onChange={(e) => setDurationDays(Number(e.target.value))}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Código de Rastreio do Kit <span className="text-slate-400">(opcional)</span>
                                </label>
                                <input
                                    type="text"
                                    maxLength={100}
                                    placeholder="Ex.: BR123456789SP"
                                    value={kitTrackingCode}
                                    onChange={(e) => setKitTrackingCode(e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={submittingActivate}
                                className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                            >
                                <PackageCheck className="h-4 w-4" />
                                {submittingActivate ? 'Ativando...' : 'Ativar Assinatura'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
