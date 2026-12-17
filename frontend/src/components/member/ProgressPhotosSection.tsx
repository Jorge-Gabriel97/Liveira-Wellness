import {useEffect, useState, type ChangeEvent} from 'react';
import {Camera, ExternalLink, FileText, Loader2, Upload} from 'lucide-react';
import {api} from '../../services/api';

export interface PrivateMediaItem {
    id: string;
    category: string;
    originalFilename: string;
    contentType: string;
    sizeBytes: number;
    description?: string | null;
    downloadUrl: string;
    createdAt: string;
}

interface ProgressPhotosSectionProps {
    subscriptionId?: string | null;
    canUpload?: boolean;
}

const CONTROL_CLASS =
    'w-full rounded-lg border border-teal-500/20 bg-[#0A0F12]/90 px-2.5 py-1.5 text-xs text-[#F8FAFC] placeholder-slate-500 transition-colors focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20';

export function ProgressPhotosSection({
                                          subscriptionId,
                                          canUpload = false,
                                      }: ProgressPhotosSectionProps) {
    const [items, setItems] = useState<PrivateMediaItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [category, setCategory] = useState('PROGRESS_PHOTO');
    const [description, setDescription] = useState('');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [feedback, setFeedback] = useState<{
        type: 'success' | 'error';
        message: string;
    } | null>(null);

    async function loadMedia(subId: string) {
        setLoading(true);
        setFeedback(null);
        try {
            const response = await api.get<PrivateMediaItem[]>(
                `/subscriptions/${subId}/media`
            );
            setItems(response.data);
        } catch {
            setFeedback({
                type: 'error',
                message: 'Não foi possível carregar as fotos e arquivos.',
            });
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (!subscriptionId) {
            setItems([]);
            return;
        }
        loadMedia(subscriptionId);
    }, [subscriptionId]);

    function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0] ?? null;
        setSelectedFile(file);
    }

    async function handleUpload() {
        if (!subscriptionId || !selectedFile) return;

        setUploading(true);
        setFeedback(null);
        try {
            const formData = new FormData();
            formData.append('file', selectedFile);
            formData.append('category', category);
            if (description.trim()) {
                formData.append('description', description.trim());
            }

            await api.post(`/api/v1/subscriptions/${subscriptionId}/media`, formData, {
                headers: {'Content-Type': 'multipart/form-data'},
            });

            setSelectedFile(null);
            setDescription('');
            setFeedback({
                type: 'success',
                message: 'Arquivo enviado com sucesso!',
            });
            await loadMedia(subscriptionId);
        } catch {
            setFeedback({
                type: 'error',
                message: 'Falha ao enviar o arquivo. Verifique o formato (PDF, JPEG, PNG ou WEBP) e o tamanho.',
            });
        } finally {
            setUploading(false);
        }
    }

    if (!subscriptionId) {
        return null;
    }

    return (
        <div className="space-y-4 rounded-2xl border border-teal-500/15 bg-[#131E24] p-5">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Camera className="h-4 w-4 text-emerald-400"/>
                    <h4 className="text-sm font-bold text-[#F8FAFC]">
                        Fotos de Evolução e Documentos
                    </h4>
                </div>
                <span
                    className="rounded-full border border-teal-500/20 bg-[#0F171C] px-2.5 py-0.5 text-xs text-slate-300">
                    {items.length} {items.length === 1 ? 'arquivo' : 'arquivos'}
                </span>
            </div>

            {feedback && (
                <div
                    className={`rounded-lg border px-3 py-2 text-xs ${
                        feedback.type === 'success'
                            ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-200'
                            : 'border-rose-500/30 bg-rose-500/15 text-rose-200'
                    }`}
                >
                    {feedback.message}
                </div>
            )}

            {canUpload && (
                <div className="space-y-3 rounded-xl border border-teal-500/15 bg-[#0F171C] p-3.5">
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-medium text-slate-300">
                                Categoria
                            </label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className={CONTROL_CLASS}
                            >
                                <option value="PROGRESS_PHOTO" className="bg-[#0F171C] text-[#F8FAFC]">
                                    Foto de Evolução
                                </option>
                                <option value="EXAM_DOCUMENT" className="bg-[#0F171C] text-[#F8FAFC]">
                                    Exame / Documento
                                </option>
                                <option value="OTHER" className="bg-[#0F171C] text-[#F8FAFC]">
                                    Outro
                                </option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-medium text-slate-300">
                                Arquivo (PDF, JPEG, PNG, WEBP)
                            </label>
                            <input
                                type="file"
                                accept=".pdf,image/jpeg,image/png,image/webp"
                                onChange={handleFileChange}
                                className="w-full text-xs text-slate-400 file:mr-2.5 file:rounded-lg file:border file:border-emerald-500/30 file:bg-emerald-500/15 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-emerald-300 hover:file:bg-emerald-500/25"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-medium text-slate-300">
                            Observação (opcional)
                        </label>
                        <input
                            type="text"
                            maxLength={255}
                            placeholder="Ex.: Foto frente/lado da Semana 4 ou exame recente"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className={CONTROL_CLASS}
                        />
                    </div>

                    <button
                        type="button"
                        disabled={!selectedFile || uploading}
                        onClick={handleUpload}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-emerald-400 disabled:opacity-50"
                    >
                        {uploading ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin"/>
                        ) : (
                            <Upload className="h-3.5 w-3.5"/>
                        )}
                        {uploading ? 'Enviando...' : 'Enviar Arquivo'}
                    </button>
                </div>
            )}

            {loading ? (
                <div className="flex items-center gap-2 py-3 text-xs text-slate-400">
                    <Loader2 className="h-4 w-4 animate-spin text-emerald-400"/>
                    Carregando arquivos...
                </div>
            ) : items.length === 0 ? (
                <p className="py-2 text-xs text-slate-400">
                    Nenhuma foto ou documento anexado até o momento.
                </p>
            ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                    {items.map((media) => {
                        const isImage = media.contentType.startsWith('image/');
                        return (
                            <div
                                key={media.id}
                                className="overflow-hidden rounded-xl border border-teal-500/15 bg-[#0F171C]"
                            >
                                {isImage ? (
                                    <a
                                        href={media.downloadUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="block h-36 w-full overflow-hidden bg-[#0A0F12]"
                                    >
                                        <img
                                            src={media.downloadUrl}
                                            alt={media.description || media.originalFilename}
                                            className="h-full w-full object-cover transition-transform duration-200 hover:scale-[1.02]"
                                        />
                                    </a>
                                ) : (
                                    <div className="flex h-24 items-center justify-center bg-[#0A0F12] text-teal-400">
                                        <FileText className="h-8 w-8"/>
                                    </div>
                                )}

                                <div className="space-y-1 p-3 text-xs">
                                    <p className="truncate font-semibold text-[#F8FAFC]">
                                        {media.originalFilename}
                                    </p>
                                    {media.description && (
                                        <p className="line-clamp-2 text-slate-400">
                                            {media.description}
                                        </p>
                                    )}
                                    <div
                                        className="flex items-center justify-between pt-1.5 text-[11px] text-slate-400">
                                        <span>
                                            {new Date(media.createdAt).toLocaleDateString('pt-BR')}
                                        </span>
                                        <a
                                            href={media.downloadUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1 font-medium text-emerald-400 hover:text-emerald-300 hover:underline"
                                        >
                                            Abrir <ExternalLink className="h-3 w-3"/>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
