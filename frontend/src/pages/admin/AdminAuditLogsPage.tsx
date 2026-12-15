import { useEffect, useState } from 'react';
import { api } from '../../services/api';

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
        params: { page: 0, size: 20 },
      })
      .then(({ data }) => {
        setLogs(data.content);
        setTotal(data.totalElements);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Trilha de Auditoria</h1>
          <p className="mt-1 text-sm text-slate-500">
            Registros administrativos do sistema ({total} no total)
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Carregando logs...</div>
        ) : logs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Conexão com <code>/api/v1/admin/audit-logs</code> validada (0 registros ainda).
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Ação</th>
                <th className="px-4 py-3">Entidade</th>
                <th className="px-4 py-3">Autor</th>
                <th className="px-4 py-3">Data</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{log.action}</td>
                  <td className="px-4 py-3 text-slate-600">{log.entityType}</td>
                  <td className="px-4 py-3 text-slate-600">{log.actorEmail ?? '-'}</td>
                  <td className="px-4 py-3 text-slate-500">
                    {new Date(log.createdAt).toLocaleString('pt-BR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
