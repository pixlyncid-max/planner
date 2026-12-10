import { Link, router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/Components/ui/Button';
import { Chip } from '@/Components/ui/Chip';
import { EmptyState } from '@/Components/ui/EmptyState';
import { AdminLayout } from '@/Layouts/AdminLayout';
import type { ActivityLogItem } from './Index';

interface ActivityLogsShowProps {
    workspace: { id: number; name: string };
    logs: ActivityLogItem[];
    pagination: {
        currentPage: number;
        lastPage: number;
        total: number;
    };
}

export default function Show({ workspace, logs, pagination }: ActivityLogsShowProps) {
    return (
        <AdminLayout title={`Log aktivitas: ${workspace.name}`} activeTab="activity-logs">
            <div className="mb-5">
                <Link
                    href="/admin/activity-logs"
                    className="mb-2 inline-flex items-center gap-1.5 text-[12px] text-[var(--text-muted)] hover:text-[var(--text)]"
                >
                    <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Kembali ke semua log aktivitas</span>
                </Link>
                <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.01em]">
                    Log aktivitas: {workspace.name}
                </h1>
            </div>

            {logs.length === 0 ? (
                <EmptyState message="Belum ada catatan aktivitas untuk pelanggan ini." />
            ) : (
                <div className="overflow-x-auto rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)]">
                    <table className="w-full border-collapse text-left">
                        <thead>
                            <tr className="border-b border-[var(--border)] text-[12px] text-[var(--text-muted)]">
                                <th className="px-4 py-2.5 font-normal">Waktu</th>
                                <th className="px-4 py-2.5 font-normal">Pelaku</th>
                                <th className="px-4 py-2.5 font-normal">Kejadian</th>
                                <th className="px-4 py-2.5 font-normal">Keterangan</th>
                                <th className="px-4 py-2.5 font-normal">IP</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.map((log) => (
                                <tr
                                    key={log.id}
                                    className="border-b border-[var(--border)] text-[13px] last:border-b-0"
                                >
                                    <td className="tabular-nums whitespace-nowrap px-4 py-3 text-[12px] text-[var(--text-muted)]">
                                        {log.createdAt}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <span className="font-medium">{log.actorName}</span>
                                            {log.isImpersonated && (
                                                <Chip color="var(--danger)" fgColor="var(--danger)">
                                                    Impersonate: {log.impersonatorName ?? 'Admin'}
                                                </Chip>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 font-mono text-[12px] text-[var(--text-muted)]">
                                        {log.event}
                                    </td>
                                    <td className="px-4 py-3">{log.description}</td>
                                    <td className="tabular-nums px-4 py-3 text-[12px] text-[var(--text-muted)]">
                                        {log.ip ?? '—'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {pagination.lastPage > 1 && (
                <div className="mt-4 flex items-center justify-between text-[12px] text-[var(--text-muted)]">
                    <span>Total {pagination.total} aktivitas</span>
                    <div className="flex gap-2">
                        {pagination.currentPage > 1 && (
                            <Button
                                variant="ghost"
                                onClick={() =>
                                    router.get(`/admin/activity-logs/${workspace.id}`, {
                                        page: pagination.currentPage - 1,
                                    })
                                }
                            >
                                Sebelumnya
                            </Button>
                        )}
                        {pagination.currentPage < pagination.lastPage && (
                            <Button
                                variant="ghost"
                                onClick={() =>
                                    router.get(`/admin/activity-logs/${workspace.id}`, {
                                        page: pagination.currentPage + 1,
                                    })
                                }
                            >
                                Berikutnya
                            </Button>
                        )}
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
