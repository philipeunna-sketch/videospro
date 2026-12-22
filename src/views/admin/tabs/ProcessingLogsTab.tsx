import React, { useState, useEffect } from 'react';
import { useApp } from '../../../context/AppContext';
import {
  History,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Search,
  Filter,
  Shield,
  Sparkles,
  Loader2,
  Terminal
} from 'lucide-react';
import { AIVideoTask, AuditLog } from '../../../types';

export const ProcessingLogsTab: React.FC = () => {
  const { auditLogs } = useApp();

  const [tasks, setTasks] = useState<AIVideoTask[]>([]);
  const [dbLogs, setDbLogs] = useState<AuditLog[]>(auditLogs);
  const [loading, setLoading] = useState(false);
  const [activeLogSection, setActiveLogSection] = useState<'tasks' | 'audit'>('tasks');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resTasks, resAudit] = await Promise.all([
        fetch('/api/ai/video-tasks'),
        fetch('/api/audit-logs')
      ]);

      if (resTasks.ok) {
        const tasksData = await resTasks.json();
        setTasks(tasksData);
      }
      if (resAudit.ok) {
        const auditData = await resAudit.json();
        setDbLogs(auditData);
      }
    } catch {} finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredTasks = tasks.filter(t => {
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      if (!t.title.toLowerCase().includes(q) && !t.prompt.toLowerCase().includes(q)) return false;
    }
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    return true;
  });

  const filteredLogs = dbLogs.filter(l => {
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      if (!l.action.toLowerCase().includes(q) && !l.details.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-neutral-800/80">
        <div>
          <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            <span>Logs de Processamento & Auditoria</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-bold">
              RASTREAMENTO
            </span>
          </h2>
          <p className="text-xs text-neutral-400">
            Registro detalhado de renderizações de mídia por IA, transcodificações e auditoria de ações administrativas
          </p>
        </div>

        <button
          onClick={fetchData}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs text-neutral-300 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Atualizar Logs</span>
        </button>
      </div>

      {/* Tabs Switcher: Tarefas de IA vs Auditoria */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-[#141414] border border-neutral-800 w-fit">
        <button
          onClick={() => setActiveLogSection('tasks')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeLogSection === 'tasks' ? 'bg-purple-600 text-white shadow-md' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Fila & Tarefas de IA ({tasks.length})</span>
        </button>

        <button
          onClick={() => setActiveLogSection('audit')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeLogSection === 'audit' ? 'bg-cyan-600 text-white shadow-md' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Auditoria do Sistema ({dbLogs.length})</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-[#141414] p-3 rounded-2xl border border-neutral-800">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Pesquisar nos registros de processamento..."
            className="w-full bg-[#1A1A1A] border border-neutral-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        {activeLogSection === 'tasks' && (
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="bg-[#1A1A1A] border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            <option value="all">Status: Todos</option>
            <option value="Concluído">Concluídos</option>
            <option value="Processando">Em Processamento</option>
            <option value="Falhou">Falhou</option>
          </select>
        )}
      </div>

      {/* SECTION 1: AI VIDEO TASKS LOG TABLE */}
      {activeLogSection === 'tasks' && (
        <div className="bg-[#141414] border border-neutral-800 rounded-2xl overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#181818] border-b border-neutral-800 text-neutral-400 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Identificador & Título</th>
                  <th className="py-3 px-4">Provedor & Modelo</th>
                  <th className="py-3 px-4">Resolução / Formato</th>
                  <th className="py-3 px-4">Status & Progresso</th>
                  <th className="py-3 px-4">Mensagem de Execução</th>
                  <th className="py-3 px-4 text-right">Data/Hora</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60 text-neutral-300">
                {filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-neutral-500">
                      Nenhuma tarefa registrada nesta visualização.
                    </td>
                  </tr>
                ) : (
                  filteredTasks.map(t => {
                    const isDone = t.status === 'Concluído';
                    const isFail = t.status === 'Falhou';
                    return (
                      <tr key={t.id} className="hover:bg-neutral-800/40 transition-colors">
                        <td className="py-3 px-4">
                          <p className="font-bold text-white text-xs">{t.title}</p>
                          <span className="font-mono text-[10px] text-neutral-500">{t.id}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-neutral-300 font-medium">{t.provider}</span>
                          <p className="text-[10px] text-neutral-500">{t.model}</p>
                        </td>
                        <td className="py-3 px-4 font-mono text-neutral-400 text-[11px]">
                          {t.resolution} · {t.format} · {t.duration}s
                        </td>
                        <td className="py-3 px-4">
                          <div className="space-y-1 max-w-[140px]">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                isDone
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                  : isFail
                                  ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                  : 'bg-purple-500/10 text-purple-400 border border-purple-500/20 animate-pulse'
                              }`}
                            >
                              {t.status} ({t.progressPercent}%)
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-neutral-400 text-[11px] max-w-xs truncate">
                          {t.statusMessage || 'Sem observações adicionais.'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-[11px] text-neutral-500 whitespace-nowrap">
                          {new Date(t.createdAt).toLocaleString('pt-BR')}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECTION 2: SYSTEM AUDIT LOGS TABLE */}
      {activeLogSection === 'audit' && (
        <div className="bg-[#141414] border border-neutral-800 rounded-2xl overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#181818] border-b border-neutral-800 text-neutral-400 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Ação Registrada</th>
                  <th className="py-3 px-4">Responsável</th>
                  <th className="py-3 px-4">Detalhes da Operação</th>
                  <th className="py-3 px-4">Endereço IP</th>
                  <th className="py-3 px-4 text-right">Data/Hora</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60 text-neutral-300">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-neutral-500">
                      Nenhum registro de auditoria encontrado.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map(l => (
                    <tr key={l.id} className="hover:bg-neutral-800/40 transition-colors">
                      <td className="py-3 px-4">
                        <span className="font-mono font-bold text-xs text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                          {l.action}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-white">
                        {l.performedBy}
                      </td>
                      <td className="py-3 px-4 text-neutral-400 text-[11px] max-w-md">
                        {l.details}
                      </td>
                      <td className="py-3 px-4 font-mono text-neutral-500 text-[11px]">
                        {l.ipAddress || '127.0.0.1'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[11px] text-neutral-500 whitespace-nowrap">
                        {new Date(l.timestamp).toLocaleString('pt-BR')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
