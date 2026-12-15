import {useEffect, useState, type FormEvent} from 'react';
import {Calendar, Clock, Link as LinkIcon, Plus, CheckCircle2} from 'lucide-react';
import {adminService} from '../../services/adminService';
import type {AvailableSlotResponse} from '../../types/admin';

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
                <h1 className="text-2xl font-bold text-slate-900">Horários de Avaliação Inicial</h1>
                <p className="mt-1 text-sm text-slate-500">
                    Abra janelas na agenda para novos clientes reservarem a consulta de triagem.
                </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-12">
                {/* Formulário de Criação */}
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
                    <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900">
                        <Plus className="h-4 w-4 text-emerald-600"/>
                        Novo Horário Disponível
                    </h2>

                    {feedback && (
                        <div
                            className={`mb-4 rounded-lg border px-4 py-3 text-sm ${
                                feedback.type === 'success'
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                    : 'border-rose-200 bg-rose-50 text-rose-700'
                            }`}
                        >
                            {feedback.message}
                        </div>
                    )}

                    <form onSubmit={handleCreateSlot} className="space-y-4">
                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">Data</label>
                            <input
                                type="date"
                                required
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">Início</label>
                                <input
                                    type="time"
                                    required
                                    value={startHour}
                                    onChange={(e) => setStartHour(e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-slate-700">Duração</label>
                                <select
                                    value={durationMinutes}
                                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                >
                                    <option value={30}>30 minutos</option>
                                    <option value={45}>45 minutos</option>
                                    <option value={60}>60 minutos</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                Link da Videoconferência <span className="text-slate-400">(opcional)</span>
                            </label>
                            <div className="relative">
                                <LinkIcon
                                    className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"/>
                                <input
                                    type="url"
                                    maxLength={500}
                                    placeholder="https://meet.google.com/..."
                                    value={meetingUrl}
                                    onChange={(e) => setMeetingUrl(e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
                        >
                            <CheckCircle2 className="h-4 w-4"/>
                            {submitting ? 'Salvando...' : 'Publicar Horário'}
                        </button>
                    </form>
                </div>

                {/* Lista de Horários Livres */}
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-base font-semibold text-slate-900">
                            Janelas Disponíveis ({slots.length})
                        </h2>
                    </div>

                    {loadingSlots ? (
                        <p className="py-8 text-center text-sm text-slate-500">Carregando agenda...</p>
                    ) : slots.length === 0 ? (
                        <div
                            className="rounded-lg border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
                            Nenhum horário livre cadastrado no momento. Use o formulário ao lado para abrir novas
                            janelas.
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {slots.map((slot) => {
                                const start = new Date(slot.startTime);
                                const end = new Date(slot.endTime);
                                return (
                                    <div key={slot.id} className="flex items-center justify-between py-3.5">
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                                                <Calendar className="h-5 w-5"/>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-slate-900">
                                                    {start.toLocaleDateString('pt-BR', {
                                                        weekday: 'long',
                                                        day: '2-digit',
                                                        month: 'long',
                                                    })}
                                                </p>
                                                <p className="flex items-center gap-1.5 text-xs text-slate-500">
                                                    <Clock className="h-3.5 w-3.5"/>
                                                    {start.toLocaleTimeString('pt-BR', {
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })} —{' '}
                                                    {end.toLocaleTimeString('pt-BR', {
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </p>
                                            </div>
                                        </div>

                                        <span
                                            className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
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
