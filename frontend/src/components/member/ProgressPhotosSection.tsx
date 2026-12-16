import { useEffect, useState, type ChangeEvent } from 'react';
import { Camera, ExternalLink, FileText, Loader2, Upload } from 'lucide-react';
import { api } from '../../services/api';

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
                `/api/v1/subscriptions/${subId}/media`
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
                headers: { 'Content-Type': 'multipart/form-data' },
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
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
        <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
        <Camera className="h-4 w-4 text-emerald-600" />
        <h4 className="text-sm font-bold text-slate-900">
            Fotos de Evolução e Documentos
    </h4>
    </div>
    <span className="text-xs text-slate-500">
        {items.length} {items.length === 1 ? 'arquivo' : 'arquivos'}
    </span>
    </div>

    {feedback && (
        <div
            className={`rounded-lg border px-3 py-2 text-xs ${
            feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-700'
        }`}
    >
        {feedback.message}
        </div>
    )}

    {canUpload && (
        <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-3">
        <div className="grid gap-2 sm:grid-cols-2">
        <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
            Categoria
            </label>
            <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800"
        >
        <option value="PROGRESS_PHOTO">Foto de Evolução</option>
    <option value="EXAM_DOCUMENT">Exame / Documento</option>
        <option value="OTHER">Outro</option>
    </select>
    </div>

    <div>
    <label className="mb-1 block text-xs font-medium text-slate-700">
        Arquivo (PDF, JPEG, PNG, WEBP)
        </label>
        <input
        type="file"
        accept=".pdf,image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="w-full text-xs text-slate-600 file:mr-2 file:rounded-md file:border-0 file:bg-emerald-50 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
        />
        </div>
        </div>

        <div>
        <label className="mb-1 block text-xs font-medium text-slate-700">
            Observação (opcional)
            </label>
            <input
        type="text"
        maxLength={255}
        placeholder="Ex.: Foto frente/lado da Semana 4 ou exame recente"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-800"
            />
            </div>

            <button
        type="button"
        disabled={!selectedFile || uploading}
        onClick={handleUpload}
        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
            {uploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                    <Upload className="h-3.5 w-3.5" />
                )}
        {uploading ? 'Enviando...' : 'Enviar Arquivo'}
        </button>
        </div>
    )}

    {loading ? (
        <div className="flex items-center gap-2 py-3 text-xs text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin" />
            Carregando arquivos...
        </div>
    ) : items.length === 0 ? (
        <p className="py-2 text-xs text-slate-500">
            Nenhuma foto ou documento anexado até o momento.
    </p>
    ) : (
        <div className="grid gap-3 sm:grid-cols-2">
            {items.map((media) => {
                    const isImage = media.contentType.startsWith('image/');
                    return (
                        <div
                            key={media.id}
                    className="overflow-hidden rounded-lg border border-slate-200 bg-white"
                        >
                        {isImage ? (
                                    <a
                                        href={media.downloadUrl}
                                target="_blank"
                            rel="noreferrer"
                            className="block h-36 w-full overflow-hidden bg-slate-100"
                            >
                            <img
                                src={media.downloadUrl}
                            alt={media.description || media.originalFilename}
                            className="h-full w-full object-cover"
                                />
                                </a>
                ) : (
                        <div className="flex h-24 items-center justify-center bg-slate-100 text-slate-500">
                        <FileText className="h-8 w-8" />
                            </div>
                    )}

                    <div className="space-y-1 p-2.5 text-xs">
                    <p className="truncate font-semibold text-slate-900">
                        {media.originalFilename}
                        </p>
                    {media.description && (
                        <p className="line-clamp-2 text-slate-600">
                            {media.description}
                            </p>
                    )}
                    <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
                        <span>
                            {new Date(media.createdAt).toLocaleDateString('pt-BR')}
                        </span>
                        <a
                    href={media.downloadUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:underline"
                        >
                        Abrir <ExternalLink className="h-3 w-3" />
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
