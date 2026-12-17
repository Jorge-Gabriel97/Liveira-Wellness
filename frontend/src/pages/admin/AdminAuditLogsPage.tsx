import {useEffect, useState} from 'react';
import {api} from '../../services/api';

interface AuditLogItem {
    id: string;
    actorEmail?: string;
    action: string;
    entityType: string;
    entityId?: string;
    createdAt: string;
}

interface PageResponse<T> {
    content: T[];
    totalElements: number;
}

export function AdminAuditLogsPage() {
    const [logs, setLogs] = useState<AuditLogItem[]>([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api
            .get<PageResponse<AuditLogItem>>('/admin/audit-logs', {
                params: {page: 0, size: 20},
            })
            .then(({data}) => {
                setLogs(data.content);
                setTotal(data.totalElements);
            })
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
          <span className="text-[11px] font-semibold uppercase tracking-widest text-teal-400">
            Livera Movement // Admin
          </span>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#F8FAFC]">
                        Trilha de Auditoria
                    </h1>
                    <p className="mt-1 text-sm text-slate-400">
                        Registros administrativos do sistema ({total} no total)
                    </p>
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-teal-500/15 bg-[#131E24]">
                {loading ? (
                    <div className="p-8 text-center text-sm text-slate-400">Carregando logs...</div>
                ) : logs.length === 0 ? (
                    <div className="p-8 text-center text-sm text-slate-400">
                        Conexão com{' '}
                        <code className="rounded bg-[#0F171C] px-1.5 py-0.5 text-teal-300">
                            /api/v1/admin/audit-logs
                        </code>{' '}
                        validada (0 registros ainda).
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead
                                className="border-b border-teal-500/15 bg-[#0F171C] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            <tr>
                                <th className="px-4 py-3.5">Ação</th>
                                <th className="px-4 py-3.5">Entidade</th>
                                <th className="px-4 py-3.5">Autor</th>
                                <th className="px-4 py-3.5">Data</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                            {logs.map((log) => (
                                <tr
                                    key={log.id}
                                    className="transition-colors hover:bg-white/[0.03]"
                                >
                                    <td className="px-4 py-3.5 font-medium text-[#F8FAFC]">
                      <span
                          className="rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-300">
                        {log.action}
                      </span>
                                    </td>
                                    <td className="px-4 py-3.5 text-slate-300">{log.entityType}</td>
                                    <td className="px-4 py-3.5 text-slate-300">{log.actorEmail ?? '-'}</td>
                                    <td className="px-4 py-3.5 text-slate-400">
                                        {new Date(log.createdAt).toLocaleString('pt-BR')}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
