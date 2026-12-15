import { useEffect, useState, type FormEvent } from 'react';
import {
    Calendar,
    CheckCircle2,
    ClipboardCheck,
    Clock,
    CreditCard,
    ExternalLink,
    MessageSquareHeart,
    Package,
    Send,
    Sparkles,
    Target,
    Video,
} from 'lucide-react';
import { ProgressPhotosSection } from '../../components/media/ProgressPhotosSection.tsx';
import { memberService } from '../../services/memberService';
import type { AvailableSlotResponse, SubscriptionStatus } from '../../types/admin';
import type {
    BookingResponse,
    SubscriptionSummaryResponse,
    WeeklyCheckinResponse,
} from '../../types/member';

const STATUS_CONFIG: Record<
    SubscriptionStatus,
    { title: string; subtitle: string; badge: string }
> = {
    PENDING_BOOKING: {
        title: 'Agende sua Avaliação Inicial',
        subtitle: 'Escolha um dos horários livres abaixo para conversar com nossa equipe.',
        badge: 'bg-amber-100 text-amber-800',
    },
    PENDING_ASSESSMENT: {
        title: 'Avaliação Inicial Agendada',
        subtitle: 'Sua reunião está confirmada. Após a conversa, liberaremos seu plano personalizado.',
        badge: 'bg-blue-100 text-blue-800',
    },
    APPROVED_AWAITING_PAYMENT: {
        title: 'Plano Aprovado — Aguardando Pagamento',
        subtitle: 'Seu protocolo foi definido! Conclua o pagamento pelo link seguro abaixo.',
        badge: 'bg-indigo-100 text-indigo-800',
    },
    PAID_AWAITING_KIT: {
        title: 'Pagamento Confirmado — Preparando Kit',
        subtitle: 'Estamos separando seu kit. Assim que postado, o rastreio aparecerá aqui.',
        badge: 'bg-purple-100 text-purple-800',
    },
    ACTIVE: {
        title: 'Programa Ativo',
        subtitle: 'Tudo pronto! Envie seu check-in semanal e acompanhe o retorno do especialista.',
        badge: 'bg-emerald-100 text-emerald-800',
    },
    EXPIRED: {
        title: 'Assinatura Expirada',
        subtitle: 'O ciclo do seu programa foi encerrado. Entre em contato para renovação.',
        badge: 'bg-orange-100 text-orange-800',
    },
    CANCELLED: {
        title: 'Assinatura Cancelada',
        subtitle: 'Esta assinatura foi cancelada.',
        badge: 'bg-rose-100 text-rose-800',
    },
};

export function MemberDashboardPage() {
    const [subscription, setSubscription] = useState<SubscriptionSummaryResponse | null>(null);
    const [booking, setBooking] = useState<BookingResponse | null>(null);
    const [slots, setSlots] = useState<AvailableSlotResponse[]>([]);
    const [checkins, setCheckins] = useState<WeeklyCheckinResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Formulário de agendamento
    const [selectedSlotId, setSelectedSlotId] = useState<string>('');
    const [clientNotes, setClientNotes] = useState('');
    const [submittingBooking, setSubmittingBooking] = useState(false);
    const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);

    // Formulário de check-in semanal
    const [weekNumber, setWeekNumber] = useState<number>(1);
    const [weightKg, setWeightKg] = useState<string>('');
    const [energyLevel, setEnergyLevel] = useState<number>(8);
    const [sleepQuality, setSleepQuality] = useState<number>(8);
    const [planAdherencePct, setPlanAdherencePct] = useState<number>(85);
    const [checkinNotes, setCheckinNotes] = useState('');
    const [submittingCheckin, setSubmittingCheckin] = useState(false);
    const [checkinSuccess, setCheckinSuccess] = useState<string | null>(null);

    async function loadMemberData() {
        setLoading(true);
        setError(null);
        try {
            const sub = await memberService.getMySubscription();
            setSubscription(sub);

            if (sub.status === 'PENDING_BOOKING') {
                const available = await memberService.listAvailableSlots();
                setSlots(available);
            } else {
                const myBooking = await memberService.getMyBooking();
                setBooking(myBooking);
            }

            if (sub.status === 'ACTIVE') {
                const list = await memberService.listMyCheckins();
                setCheckins(list);
                const maxWeek = list.reduce((max, c) => Math.max(max, c.weekNumber), 0);
                setWeekNumber(maxWeek + 1);
            }
        } catch {
            setError('Não foi possível carregar os dados da sua assinatura.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadMemberData();
    }, []);

    async function handleBookSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!selectedSlotId) return;

        setSubmittingBooking(true);
        setError(null);
        try {
            await memberService.bookConsultation({
                slotId: selectedSlotId,
                clientNotes: clientNotes.trim() || undefined,
            });
            setBookingSuccess('Avaliação inicial agendada com sucesso!');
            await loadMemberData();
        } catch (err: unknown) {
            const msg =
                (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
                'Não foi possível reservar este horário. Ele pode ter sido ocupado há pouco.';
            setError(msg);
        } finally {
            setSubmittingBooking(false);
        }
    }

    async function handleCheckinSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setSubmittingCheckin(true);
        setError(null);
        setCheckinSuccess(null);

        try {
            await memberService.submitCheckin({
                weekNumber: Number(weekNumber),
                weightKg: weightKg.trim() ? Number(weightKg) : undefined,
                energyLevel: Number(energyLevel),
                sleepQuality: Number(sleepQuality),
                planAdherencePct: Number(planAdherencePct),
                clientNotes: checkinNotes.trim() || undefined,
            });
            setCheckinSuccess(`Check-in da Semana ${weekNumber} enviado com sucesso!`);
            setWeightKg('');
            setCheckinNotes('');
            await loadMemberData();
        } catch (err: unknown) {
            const msg =
                (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
                'Não foi possível enviar o check-in semanal.';
            setError(msg);
        } finally {
            setSubmittingCheckin(false);
        }
    }

    if (loading) {
        return <div className="p-8 text-center text-sm text-slate-500">Carregando seu painel...</div>;
    }

    if (error && !subscription) {
        return (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
                {error}
            </div>
        );
    }

    if (!subscription) {
        return (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
                Nenhuma assinatura vinculada à sua conta foi encontrada.
            </div>
        );
    }

    const statusMeta = STATUS_CONFIG[subscription.status] ?? {
        title: subscription.status,
        subtitle: '',
        badge: 'bg-slate-100 text-slate-700',
    };

    return (
        <div className="mx-auto max-w-4xl space-y-6">
            {/* Cabeçalho e Status Principal */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <span
                            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusMeta.badge}`}
                        >
                            {subscription.status}
                        </span>
                        <h1 className="mt-3 text-2xl font-bold text-slate-900">{statusMeta.title}</h1>
                        <p className="mt-1 text-sm text-slate-500">{statusMeta.subtitle}</p>
                    </div>

                    <div className="rounded-xl bg-slate-50 px-4 py-3 text-right">
                        <p className="text-xs uppercase tracking-wide text-slate-400">Plano</p>
                        <p className="text-base font-bold text-emerald-700">
                            {subscription.approvedPlan || subscription.selectedPlan}
                        </p>
                        {subscription.approvedPriceBrl != null && (
                            <p className="text-xs font-medium text-slate-600">
                                {subscription.approvedPriceBrl.toLocaleString('pt-BR', {
                                    style: 'currency',
                                    currency: 'BRL',
                                })}
                            </p>
                        )}
                    </div>
                </div>

                {subscription.mainGoal && (
                    <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-emerald-50/70 p-3.5 text-sm text-emerald-950">
                        <Target className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <div>
                            <span className="font-semibold">Objetivo principal: </span>
                            {subscription.mainGoal}
                        </div>
                    </div>
                )}
            </div>

            {bookingSuccess && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                    {bookingSuccess}
                </div>
            )}

            {checkinSuccess && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                    {checkinSuccess}
                </div>
            )}

            {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    {error}
                </div>
            )}

            {/* Etapa 1: Escolher Horário de Avaliação (PENDING_BOOKING) */}
            {subscription.status === 'PENDING_BOOKING' && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
                        <Calendar className="h-5 w-5 text-emerald-600" />
                        Horários Disponíveis
                    </h2>

                    {slots.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
                            Ainda não há horários livres publicados pela equipe. Tente novamente em instantes.
                        </div>
                    ) : (
                        <form onSubmit={handleBookSubmit} className="space-y-5">
                            <div className="grid gap-3 sm:grid-cols-2">
                                {slots.map((slot) => {
                                    const start = new Date(slot.startTime);
                                    const end = new Date(slot.endTime);
                                    const isSelected = selectedSlotId === slot.id;

                                    return (
                                        <button
                                            key={slot.id}
                                            type="button"
                                            onClick={() => setSelectedSlotId(slot.id)}
                                            className={`flex flex-col rounded-xl border p-4 text-left transition-all ${
                                                isSelected
                                                    ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-500/20'
                                                    : 'border-slate-200 hover:border-emerald-300 hover:bg-slate-50'
                                            }`}
                                        >
                                            <span className="text-sm font-semibold capitalize text-slate-900">
                                                {start.toLocaleDateString('pt-BR', {
                                                    weekday: 'long',
                                                    day: '2-digit',
                                                    month: 'long',
                                                })}
                                            </span>
                                            <span className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                                                <Clock className="h-3.5 w-3.5 text-emerald-600" />
                                                {start.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} —{' '}
                                                {end.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Observações para o especialista <span className="text-slate-400">(opcional)</span>
                                </label>
                                <textarea
                                    rows={3}
                                    placeholder="Conte brevemente sobre sua rotina, restrições ou dúvidas..."
                                    value={clientNotes}
                                    onChange={(e) => setClientNotes(e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={!selectedSlotId || submittingBooking}
                                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                            >
                                <CheckCircle2 className="h-4 w-4" />
                                {submittingBooking ? 'Confirmando...' : 'Confirmar Agendamento'}
                            </button>
                        </form>
                    )}
                </div>
            )}

            {/* Etapa 2: Consulta Agendada */}
            {booking && subscription.status !== 'PENDING_BOOKING' && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="space-y-1">
                            <span className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                                Consulta de Avaliação
                            </span>
                            <p className="text-base font-bold capitalize text-slate-900">
                                {new Date(booking.startTime).toLocaleDateString('pt-BR', {
                                    weekday: 'long',
                                    day: '2-digit',
                                    month: 'long',
                                })}{' '}
                                às{' '}
                                {new Date(booking.startTime).toLocaleTimeString('pt-BR', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                            </p>
                            {booking.clientNotes && (
                                <p className="text-xs text-slate-500">Suas notas: {booking.clientNotes}</p>
                            )}
                        </div>

                        {booking.meetingUrl && (
                            <a
                                href={booking.meetingUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                <Video className="h-4 w-4" />
                                Entrar na Sala
                                <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                        )}
                    </div>
                </div>
            )}

            {/* Etapa 3: Link de Pagamento */}
            {subscription.status === 'APPROVED_AWAITING_PAYMENT' && subscription.paymentLink && (
                <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h2 className="flex items-center gap-2 text-base font-bold text-indigo-950">
                                <CreditCard className="h-5 w-5 text-indigo-600" />
                                Checkout Liberado
                            </h2>
                            <p className="mt-1 text-sm text-indigo-900/80">
                                Plano aprovado: <strong>{subscription.approvedPlan}</strong>
                                {subscription.approvedPriceBrl != null &&
                                    ` — ${subscription.approvedPriceBrl.toLocaleString('pt-BR', {
                                        style: 'currency',
                                        currency: 'BRL',
                                    })}`}
                            </p>
                        </div>

                        <a
                            href={subscription.paymentLink}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                        >
                            Realizar Pagamento
                            <ExternalLink className="h-4 w-4" />
                        </a>
                    </div>
                </div>
            )}

            {/* Etapa 4: Vigência & Rastreio do Kit */}
            {(subscription.status === 'PAID_AWAITING_KIT' || subscription.status === 'ACTIVE') && (
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                            <Sparkles className="h-4 w-4 text-emerald-600" />
                            Vigência do Programa
                        </div>
                        <p className="mt-2 text-sm text-slate-600">
                            {subscription.startDate && subscription.endDate
                                ? `${new Date(subscription.startDate + 'T00:00:00').toLocaleDateString('pt-BR')} até ${new Date(
                                    subscription.endDate + 'T00:00:00'
                                ).toLocaleDateString('pt-BR')}`
                                : 'Aguardando ativação da data de início'}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                            <Package className="h-4 w-4 text-emerald-600" />
                            Rastreio do Kit
                        </div>
                        <p className="mt-2 font-mono text-sm text-slate-700">
                            {subscription.kitTrackingCode || 'Código ainda não informado'}
                        </p>
                    </div>
                </div>
            )}

            {/* Etapa 5: Check-ins Semanais & Fotos de Evolução (quando ACTIVE) */}
            {subscription.status === 'ACTIVE' && (
                <div className="space-y-6">
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
                            <ClipboardCheck className="h-5 w-5 text-emerald-600" />
                            Registrar Check-in Semanal
                        </h2>

                        <form onSubmit={handleCheckinSubmit} className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-5">
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">Semana</label>
                                    <input
                                        type="number"
                                        min={1}
                                        required
                                        value={weekNumber}
                                        onChange={(e) => setWeekNumber(Number(e.target.value))}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">
                                        Peso (kg) <span className="text-slate-400">(opc.)</span>
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        min="20"
                                        max="500"
                                        placeholder="78.5"
                                        value={weightKg}
                                        onChange={(e) => setWeightKg(e.target.value)}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">
                                        Energia (1–10)
                                    </label>
                                    <input
                                        type="number"
                                        min={1}
                                        max={10}
                                        required
                                        value={energyLevel}
                                        onChange={(e) => setEnergyLevel(Number(e.target.value))}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">
                                        Sono (1–10)
                                    </label>
                                    <input
                                        type="number"
                                        min={1}
                                        max={10}
                                        required
                                        value={sleepQuality}
                                        onChange={(e) => setSleepQuality(Number(e.target.value))}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-medium text-slate-700">
                                        Adesão (%)
                                    </label>
                                    <input
                                        type="number"
                                        min={0}
                                        max={100}
                                        required
                                        value={planAdherencePct}
                                        onChange={(e) => setPlanAdherencePct(Number(e.target.value))}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">
                                    Como foi sua semana? <span className="text-slate-400">(opcional)</span>
                                </label>
                                <textarea
                                    rows={3}
                                    maxLength={2000}
                                    placeholder="Relate sua disposição, dificuldades, apetite ou dúvidas para o especialista..."
                                    value={checkinNotes}
                                    onChange={(e) => setCheckinNotes(e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={submittingCheckin}
                                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                            >
                                <Send className="h-4 w-4" />
                                {submittingCheckin ? 'Enviando...' : `Enviar Check-in da Semana ${weekNumber}`}
                            </button>
                        </form>
                    </div>

                    {/* Galeria & Upload de Fotos de Evolução (AWS S3) */}
                    <ProgressPhotosSection subscriptionId={subscription.id} canUpload />

                    {/* Histórico de Check-ins e Feedbacks */}
                    <div className="space-y-3">
                        <h3 className="text-base font-bold text-slate-900">
                            Histórico de Evolução ({checkins.length})
                        </h3>

                        {checkins.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
                                Você ainda não enviou nenhum check-in semanal. Preencha o formulário acima para começar!
                            </div>
                        ) : (
                            [...checkins].reverse().map((item) => (
                                <div
                                    key={item.id}
                                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                                            Semana {item.weekNumber}
                                        </span>
                                        <span className="text-xs text-slate-400">
                                            Enviado em {new Date(item.createdAt).toLocaleDateString('pt-BR')}
                                        </span>
                                    </div>

                                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
                                        {item.weightKg != null && (
                                            <span>
                                                Peso: <strong className="text-slate-900">{item.weightKg} kg</strong>
                                            </span>
                                        )}
                                        <span>
                                            Energia: <strong className="text-slate-900">{item.energyLevel}/10</strong>
                                        </span>
                                        <span>
                                            Sono: <strong className="text-slate-900">{item.sleepQuality}/10</strong>
                                        </span>
                                        <span>
                                            Adesão ao plano:{' '}
                                            <strong className="text-emerald-700">{item.planAdherencePct}%</strong>
                                        </span>
                                    </div>

                                    {item.clientNotes && (
                                        <p className="mt-3 text-sm text-slate-700">{item.clientNotes}</p>
                                    )}

                                    {item.adminFeedback ? (
                                        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                                            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                                                <MessageSquareHeart className="h-4 w-4 text-emerald-600" />
                                                Retorno do Especialista
                                            </div>
                                            <p className="mt-1.5 text-sm text-emerald-950">{item.adminFeedback}</p>
                                        </div>
                                    ) : (
                                        <p className="mt-3 text-xs italic text-slate-400">
                                            Aguardando retorno do especialista...
                                        </p>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
