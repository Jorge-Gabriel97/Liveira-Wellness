import {useEffect, useState, type FormEvent} from 'react';
import {
    CheckCircle2,
    CreditCard,
    Filter,
    PackageCheck,
    Phone,
    X,
} from 'lucide-react';
import {adminService} from '../../services/adminService';
import type {
    AdminSubscriptionItemResponse,
    SubscriptionStatus,
} from '../../types/admin';

const STATUS_LABELS: Record<SubscriptionStatus, { label: string; badge: string }> = {
    PENDING_BOOKING: {
        label: 'Aguardando Agendamento',
        badge: 'border-slate-500/30 bg-slate-500/15 text-slate-300',
    },
    PENDING_ASSESSMENT: {
        label: 'Aguardando Avaliação',
        badge: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
    },
    APPROVED_AWAITING_PAYMENT: {
        label: 'Aguardando Pagamento',
        badge: 'border-teal-500/30 bg-teal-500/15 text-teal-300',
    },
    PAID_AWAITING_KIT: {
        label: 'Pago / Envio de Kit',
        badge: 'border-cyan-500/30 bg-cyan-500/15 text-cyan-300',
    },
    ACTIVE: {
        label: 'Ativa',
        badge: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
    },
    EXPIRED: {
        label: 'Expirada',
        badge: 'border-orange-500/30 bg-orange-500/15 text-orange-300',
    },
    CANCELLED: {
        label: 'Cancelada',
        badge: 'border-rose-500/30 bg-rose-500/15 text-rose-300',
    },
};

const INPUT_CLASS =
    'w-full rounded-xl border border-teal-500/20 bg-[#0A0F12]/90 px-3 py-2 text-sm text-[#F8FAFC] placeholder-slate-500 transition-colors focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20';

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
            setFeedback({type: 'error', message: 'Erro ao carregar a fila de assinaturas.'});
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
            setFeedback({type: 'error', message: msg});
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
            setFeedback({type: 'error', message: msg});
        } finally {
            setSubmittingActivate(false);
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
                        Fila de Assinaturas
                    </h1>
                    <p className="mt-1 text-sm text-slate-400">
                        Aprovação pós-avaliação, liberação de checkout e ativação de planos ({items.length})
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-teal-400"/>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as SubscriptionStatus | '')}
                        className="rounded-xl border border-teal-500/20 bg-[#131E24] px-3 py-2 text-sm text-[#F8FAFC] transition-colors focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    >
                        <option value="" className="bg-[#0F171C] text-[#F8FAFC]">
                            Todos os status
                        </option>
                        {Object.entries(STATUS_LABELS).map(([key, cfg]) => (
                            <option key={key} value={key} className="bg-[#0F171C] text-[#F8FAFC]">
                                {cfg.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {feedback && (
                <div
                    className={`rounded-xl border px-4 py-3 text-sm ${
                        feedback.type === 'success'
                            ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-200'
                            : 'border-rose-500/30 bg-rose-500/15 text-rose-200'
                    }`}
                >
                    {feedback.message}
                </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-teal-500/15 bg-[#131E24]">
                {loading ? (
                    <div className="p-8 text-center text-sm text-slate-400">Carregando assinaturas...</div>
                ) : items.length === 0 ? (
                    <div className="p-8 text-center text-sm text-slate-400">
                        Nenhuma assinatura encontrada para o filtro selecionado.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead
                                className="border-b border-teal-500/15 bg-[#0F171C] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            <tr>
                                <th className="px-4 py-3.5">Membro</th>
                                <th className="px-4 py-3.5">Plano Solicitado / Aprovado</th>
                                <th className="px-4 py-3.5">Valor (R$)</th>
                                <th className="px-4 py-3.5">Status</th>
                                <th className="px-4 py-3.5">Cadastro</th>
                                <th className="px-4 py-3.5 text-right">Ações</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                            {items.map((item) => {
                                const statusMeta = STATUS_LABELS[item.status] ?? {
                                    label: item.status,
                                    badge: 'border-slate-500/30 bg-slate-500/15 text-slate-300',
                                };

                                return (
                                    <tr
                                        key={item.subscriptionId}
                                        className="transition-colors hover:bg-white/[0.03]"
                                    >
                                        <td className="px-4 py-3.5">
                                            <p className="font-medium text-[#F8FAFC]">{item.fullName}</p>
                                            <p className="text-xs text-slate-400">{item.email}</p>
                                            {item.phoneWhatsapp && (
                                                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                                                    <Phone className="h-3 w-3 text-emerald-400"/>
                                                    {item.phoneWhatsapp}
                                                </p>
                                            )}
                                        </td>

                                        <td className="px-4 py-3.5">
                                                <span className="font-medium text-slate-200">
                                                    {item.selectedPlan}
                                                </span>
                                            {item.approvedPlan && item.approvedPlan !== item.selectedPlan && (
                                                <span
                                                    className="ml-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/15 px-1.5 py-0.5 text-xs font-semibold text-emerald-300">
                                                        → {item.approvedPlan}
                                                    </span>
                                            )}
                                        </td>

                                        <td className="px-4 py-3.5 font-medium text-slate-200">
                                            {item.approvedPriceBrl != null
                                                ? item.approvedPriceBrl.toLocaleString('pt-BR', {
                                                    style: 'currency',
                                                    currency: 'BRL',
                                                })
                                                : '-'}
                                        </td>

                                        <td className="px-4 py-3.5">
                                                <span
                                                    className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.badge}`}
                                                >
                                                    {statusMeta.label}
                                                </span>
                                        </td>

                                        <td className="px-4 py-3.5 text-slate-400">
                                            {new Date(item.createdAt).toLocaleDateString('pt-BR')}
                                        </td>

                                        <td className="px-4 py-3.5 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                {(item.status === 'PENDING_BOOKING' ||
                                                    item.status === 'PENDING_ASSESSMENT') && (
                                                    <button
                                                        onClick={() => openApproveModal(item)}
                                                        className="inline-flex items-center gap-1.5 rounded-lg border border-teal-500/30 bg-teal-500/15 px-3 py-1.5 text-xs font-semibold text-teal-300 transition-colors hover:bg-teal-500 hover:text-slate-950"
                                                    >
                                                        <CreditCard className="h-3.5 w-3.5"/>
                                                        Aprovar Plano
                                                    </button>
                                                )}

                                                {(item.status === 'APPROVED_AWAITING_PAYMENT' ||
                                                    item.status === 'PAID_AWAITING_KIT') && (
                                                    <button
                                                        onClick={() => openActivateModal(item)}
                                                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
                                                    >
                                                        <PackageCheck className="h-3.5 w-3.5"/>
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
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-2xl border border-teal-500/25 bg-[#0F171C] p-6 shadow-2xl">
                        <div className="mb-4 flex items-center justify-between border-b border-teal-500/15 pb-3">
                            <div>
                                <h3 className="text-base font-bold text-[#F8FAFC]">Aprovar Assinatura</h3>
                                <p className="text-xs text-slate-400">{approvingItem.fullName}</p>
                            </div>
                            <button
                                onClick={() => setApprovingItem(null)}
                                className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-[#F8FAFC]"
                            >
                                <X className="h-5 w-5"/>
                            </button>
                        </div>

                        <form onSubmit={handleApproveSubmit} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-300">
                                    Plano Aprovado (ProgramPlan)
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={approvedPlan}
                                    onChange={(e) => setApprovedPlan(e.target.value)}
                                    className={`${INPUT_CLASS} uppercase`}
                                />
                                <p className="mt-1 text-xs text-slate-500">
                                    Plano solicitado pelo cliente: {approvingItem.selectedPlan}
                                </p>
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-300">
                                    Valor Aprovado (R$)
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    required
                                    value={approvedPriceBrl}
                                    onChange={(e) => setApprovedPriceBrl(e.target.value)}
                                    className={INPUT_CLASS}
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-300">
                                    Link de Pagamento
                                </label>
                                <input
                                    type="url"
                                    required
                                    maxLength={500}
                                    placeholder="https://pay.liverawellness.com/..."
                                    value={paymentLink}
                                    onChange={(e) => setPaymentLink(e.target.value)}
                                    className={INPUT_CLASS}
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-300">
                                    Observações Internas <span className="text-slate-500">(opcional)</span>
                                </label>
                                <textarea
                                    rows={3}
                                    maxLength={1000}
                                    value={adminNotes}
                                    onChange={(e) => setAdminNotes(e.target.value)}
                                    className={INPUT_CLASS}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={submittingApprove}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-400 disabled:opacity-60"
                            >
                                <CheckCircle2 className="h-4 w-4"/>
                                {submittingApprove ? 'Aprovando...' : 'Confirmar Aprovação'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal 2: Confirmar Pagamento e Ativar */}
            {activatingItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-2xl border border-teal-500/25 bg-[#0F171C] p-6 shadow-2xl">
                        <div className="mb-4 flex items-center justify-between border-b border-teal-500/15 pb-3">
                            <div>
                                <h3 className="text-base font-bold text-[#F8FAFC]">Ativar Assinatura</h3>
                                <p className="text-xs text-slate-400">{activatingItem.fullName}</p>
                            </div>
                            <button
                                onClick={() => setActivatingItem(null)}
                                className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-[#F8FAFC]"
                            >
                                <X className="h-5 w-5"/>
                            </button>
                        </div>

                        <form onSubmit={handleActivateSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-300">
                                        Data de Início
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className={INPUT_CLASS}
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-sm font-medium text-slate-300">
                                        Duração (dias)
                                    </label>
                                    <input
                                        type="number"
                                        min={1}
                                        required
                                        value={durationDays}
                                        onChange={(e) => setDurationDays(Number(e.target.value))}
                                        className={INPUT_CLASS}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-300">
                                    Código de Rastreio do Kit <span className="text-slate-500">(opcional)</span>
                                </label>
                                <input
                                    type="text"
                                    maxLength={100}
                                    placeholder="Ex.: BR123456789SP"
                                    value={kitTrackingCode}
                                    onChange={(e) => setKitTrackingCode(e.target.value)}
                                    className={INPUT_CLASS}
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={submittingActivate}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400 disabled:opacity-60"
                            >
                                <PackageCheck className="h-4 w-4"/>
                                {submittingActivate ? 'Ativando...' : 'Ativar Assinatura'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
