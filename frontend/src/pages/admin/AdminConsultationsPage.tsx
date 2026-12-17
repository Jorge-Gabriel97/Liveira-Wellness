import {useEffect, useState, type FormEvent} from 'react';
import {Calendar, CheckCircle2, Clock, Link as LinkIcon, Plus} from 'lucide-react';
import {adminService} from '../../services/adminService';
import type {AvailableSlotResponse} from '../../types/admin';

const INPUT_CLASS =
    'w-full rounded-xl border border-teal-500/20 bg-[#0A0F12]/90 px-3 py-2 text-sm text-[#F8FAFC] placeholder-slate-500 transition-colors focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20';

export function AdminConsultationsPage() {
    const [slots, setSlots] = useState<AvailableSlotResponse[]>([]);
    const [loadingSlots, setLoadingSlots] = useState(true);

    const [date, setDate] = useState('');
    const [startHour, setStartHour] = useState('09:00');
    const [durationMinutes, setDurationMinutes] = useState(45);
    const [meetingUrl, setMeetingUrl] = useState('');

    const [submitting, setSubmitting] = useState(false);
    const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    async function fetchSlots() {
        setLoadingSlots(true);
        try {
            const data = await adminService.listAvailableSlots();
            setSlots(data);
        } catch {
            setFeedback({type: 'error', message: 'Não foi possível carregar os horários disponíveis.'});
        } finally {
            setLoadingSlots(false);
        }
    }

    useEffect(() => {
        fetchSlots();
    }, []);

    async function handleCreateSlot(e: FormEvent) {
        e.preventDefault();
        setFeedback(null);

        if (!date || !startHour) {
            setFeedback({type: 'error', message: 'Selecione a data e o horário de início.'});
            return;
        }

        const startDate = new Date(`${date}T${startHour}:00`);
        const endDate = new Date(startDate.getTime() + durationMinutes * 60_000);

        if (startDate <= new Date()) {
            setFeedback({type: 'error', message: 'O horário inicial precisa estar no futuro.'});
            return;
        }

        setSubmitting(true);
        try {
            await adminService.createConsultationSlot({
                startTime: startDate.toISOString(),
                endTime: endDate.toISOString(),
                meetingUrl: meetingUrl.trim() || undefined,
            });

            setFeedback({type: 'success', message: 'Horário de avaliação publicado com sucesso!'});
            setMeetingUrl('');
            await fetchSlots();
        } catch (err: unknown) {
            const msg =
                (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
                'Erro ao criar horário. Verifique se não há conflito de agenda.';
            setFeedback({type: 'error', message: msg});
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="space-y-8">
            <div>
                <span className="text-[11px] font-semibold uppercase tracking-widest text-teal-400">
                    Livera Movement // Admin
                </span>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#F8FAFC]">
                    Horários de Avaliação Inicial
                </h1>
                <p className="mt-1 text-sm text-slate-400">
                    Abra janelas na agenda para novos clientes reservarem a consulta de triagem.
                </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-12">
                {/* Formulário de Criação */}
                <div className="rounded-2xl border border-teal-500/15 bg-[#131E24] p-6 lg:col-span-5">
                    <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-[#F8FAFC]">
                        <Plus className="h-4 w-4 text-emerald-400"/>
                        Novo Horário Disponível
                    </h2>

                    {feedback && (
                        <div
                            className={`mb-4 rounded-xl border px-4 py-3 text-sm ${
                                feedback.type === 'success'
                                    ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-200'
                                    : 'border-rose-500/30 bg-rose-500/15 text-rose-200'
                            }`}
                        >
                            {feedback.message}
                        </div>
                    )}

                    <form onSubmit={handleCreateSlot} className="space-y-4">
                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-300">Data</label>
                            <input
                                type="date"
                                required
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className={INPUT_CLASS}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-300">Início</label>
                                <input
                                    type="time"
                                    required
                                    value={startHour}
                                    onChange={(e) => setStartHour(e.target.value)}
                                    className={INPUT_CLASS}
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-300">Duração</label>
                                <select
                                    value={durationMinutes}
                                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                                    className={INPUT_CLASS}
                                >
                                    <option value={30} className="bg-[#0F171C] text-[#F8FAFC]">
                                        30 minutos
                                    </option>
                                    <option value={45} className="bg-[#0F171C] text-[#F8FAFC]">
                                        45 minutos
                                    </option>
                                    <option value={60} className="bg-[#0F171C] text-[#F8FAFC]">
                                        60 minutos
                                    </option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-300">
                                Link da Videoconferência <span className="text-slate-500">(opcional)</span>
                            </label>
                            <div className="relative">
                                <LinkIcon
                                    className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-teal-400"/>
                                <input
                                    type="url"
                                    maxLength={500}
                                    placeholder="https://meet.google.com/..."
                                    value={meetingUrl}
                                    onChange={(e) => setMeetingUrl(e.target.value)}
                                    className={`${INPUT_CLASS} pl-9`}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400 disabled:opacity-60"
                        >
                            <CheckCircle2 className="h-4 w-4"/>
                            {submitting ? 'Salvando...' : 'Publicar Horário'}
                        </button>
                    </form>
                </div>

                {/* Lista de Horários Livres */}
                <div className="rounded-2xl border border-teal-500/15 bg-[#131E24] p-6 lg:col-span-7">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-base font-bold text-[#F8FAFC]">
                            Janelas Disponíveis ({slots.length})
                        </h2>
                    </div>

                    {loadingSlots ? (
                        <p className="py-8 text-center text-sm text-slate-400">Carregando agenda...</p>
                    ) : slots.length === 0 ? (
                        <div
                            className="rounded-xl border border-dashed border-teal-500/20 bg-[#0F171C]/60 p-8 text-center text-sm text-slate-400">
                            Nenhum horário livre cadastrado no momento. Use o formulário ao lado para abrir novas
                            janelas.
                        </div>
                    ) : (
                        <div className="divide-y divide-white/5">
                            {slots.map((slot) => {
                                const start = new Date(slot.startTime);
                                const end = new Date(slot.endTime);
                                return (
                                    <div key={slot.id} className="flex items-center justify-between py-3.5">
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/15 text-emerald-400">
                                                <Calendar className="h-5 w-5"/>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium capitalize text-[#F8FAFC]">
                                                    {start.toLocaleDateString('pt-BR', {
                                                        weekday: 'long',
                                                        day: '2-digit',
                                                        month: 'long',
                                                    })}
                                                </p>
                                                <p className="flex items-center gap-1.5 text-xs text-slate-400">
                                                    <Clock className="h-3.5 w-3.5 text-teal-400"/>
                                                    {start.toLocaleTimeString('pt-BR', {
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                    })}{' '}
                                                    —{' '}
                                                    {end.toLocaleTimeString('pt-BR', {
                                                        hour: '2-digit',
                                                        minute: '2-digit',
                                                    })}
                                                </p>
                                            </div>
                                        </div>

                                        <span
                                            className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                                            Disponível
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
