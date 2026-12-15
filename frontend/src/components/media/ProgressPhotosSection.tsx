import {useEffect, useState, type ChangeEvent, type FormEvent} from 'react';
import {Camera, ExternalLink, FileText, ImagePlus, Loader2} from 'lucide-react';
import {memberService} from '../../services/memberService';
import {adminService} from '../../services/adminService';
import type {MediaCategory, PrivateMediaResponse} from '../../types/member';

interface ProgressPhotosSectionProps {
    subscriptionId: string;
    canUpload?: boolean;
}

const CATEGORY_LABELS: Record<MediaCategory, string> = {
    PROGRESS_PHOTO: 'Foto de Evolução',
    LAB_EXAM: 'Exame Laboratorial',
    PLAN_PROTOCOL: 'Protocolo / Plano',
};

export function ProgressPhotosSection({
                                          subscriptionId,
                                          canUpload = false,
                                      }: ProgressPhotosSectionProps) {
    const [items, setItems] = useState<PrivateMediaResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [category, setCategory] = useState<MediaCategory>('PROGRESS_PHOTO');
    const [description, setDescription] = useState('');

    async function loadMedia() {
        setLoading(true);
        setError(null);
        try {
            const data = canUpload
                ? await memberService.listMyMedia(subscriptionId)
                : await adminService.listSubscriptionMedia(subscriptionId);
            setItems(data);
        } catch {
            setError('Não foi possível carregar os arquivos de evolução.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadMedia();
    }, [subscriptionId]);

    function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0] ?? null;
        setSelectedFile(file);
        setError(null);
        setSuccess(null);
    }

    async function handleUpload(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!selectedFile) return;

        setUploading(true);
        setError(null);
        setSuccess(null);
        try {
            await memberService.uploadMyMedia(subscriptionId, selectedFile, category, description);
            setSelectedFile(null);
            setDescription('');
            setSuccess('Arquivo enviado com segurança para seu cofre privado!');
            await loadMedia();
        } catch (err: unknown) {
            const msg =
                (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
                'Falha ao enviar arquivo. Verifique o formato (JPEG, PNG, WEBP ou PDF) e o tamanho.';
            setError(msg);
        } finally {
            setUploading(false);
        }
    }

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                    <Camera className="h-5 w-5 text-emerald-600"/>
                    Fotos de Evolução & Documentos ({items.length})
                </h2>
                <span className="text-xs text-slate-400">Links temporários seguros (S3)</span>
            </div>

            {canUpload && (
                <form
                    onSubmit={handleUpload}
                    className="mb-6 space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                    <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                            <label className="mb-1 block text-xs font-medium text-slate-700">Categoria</label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value as MediaCategory)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                            >
                                <option value="PROGRESS_PHOTO">Foto de Evolução</option>
                                <option value="LAB_EXAM">Exame Laboratorial</option>
                            </select>
                        </div>

                        <div className="sm:col-span-2">
                            <label className="mb-1 block text-xs font-medium text-slate-700">
                                Legenda / Semana <span className="text-slate-400">(opcional)</span>
                            </label>
                            <input
                                type="text"
                                placeholder="Ex: Semana 2 - Frontal em jejum"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <label
                            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                            <ImagePlus className="h-4 w-4 text-emerald-600"/>
                            {selectedFile ? selectedFile.name : 'Selecionar foto (JPEG, PNG, WEBP) ou PDF'}
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,application/pdf"
                                onChange={handleFileChange}
                                className="hidden"
                            />
                        </label>

                        <button
                            type="submit"
                            disabled={!selectedFile || uploading}
                            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                            {uploading && <Loader2 className="h-3.5 w-3.5 animate-spin"/>}
                            {uploading ? 'Enviando...' : 'Enviar Arquivo'}
                        </button>
                    </div>
                </form>
            )}

            {success && (
                <div
                    className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                    {success}
                </div>
            )}

            {error && (
                <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                    {error}
                </div>
            )}

            {loading ? (
                <p className="py-6 text-center text-xs text-slate-500">Carregando galeria privada...</p>
            ) : items.length === 0 ? (
                <div
                    className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                    Nenhum arquivo enviado ainda.
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((item) => {
                        const isImage = item.contentType.startsWith('image/');
                        return (
                            <div
                                key={item.id}
                                className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white"
                            >
                                {isImage ? (
                                    <a href={item.downloadUrl} target="_blank" rel="noreferrer" className="block">
                                        <img
                                            src={item.downloadUrl}
                                            alt={item.description || item.originalFilename}
                                            className="h-44 w-full object-cover transition-transform hover:scale-105"
                                        />
                                    </a>
                                ) : (
                                    <a
                                        href={item.downloadUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex h-44 flex-col items-center justify-center bg-slate-50 p-4 text-slate-500 hover:bg-slate-100"
                                    >
                                        <FileText className="h-10 w-10 text-emerald-600"/>
                                        <span className="mt-2 line-clamp-1 text-xs font-medium">
                      {item.originalFilename}
                    </span>
                                    </a>
                                )}

                                <div className="space-y-1 p-3">
                                    <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                      {CATEGORY_LABELS[item.category]}
                    </span>
                                        <a
                                            href={item.downloadUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-emerald-700"
                                        >
                                            Abrir <ExternalLink className="h-3 w-3"/>
                                        </a>
                                    </div>
                                    {item.description && (
                                        <p className="text-xs font-medium text-slate-800">{item.description}</p>
                                    )}
                                    <p className="text-[11px] text-slate-400">
                                        {new Date(item.createdAt).toLocaleDateString('pt-BR')}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
