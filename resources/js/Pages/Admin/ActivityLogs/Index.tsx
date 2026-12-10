import { Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/Button';
import { Chip } from '@/Components/ui/Chip';
import { EmptyState } from '@/Components/ui/EmptyState';
import { Input } from '@/Components/ui/Input';
import { Select } from '@/Components/ui/Select';
import { AdminLayout } from '@/Layouts/AdminLayout';

export interface ActivityLogItem {
    id: number;
    workspaceId: number | null;
    workspaceName: string;
    userId: number | null;
    actorName: string;
    impersonatorId: number | null;
    impersonatorName: string | null;
    isImpersonated: boolean;
    event: string;
    description: string;
    ip: string | null;
    createdAt: string;
}

interface ActivityLogsIndexProps {
    logs: ActivityLogItem[];
    pagination: {
        currentPage: number;
        lastPage: number;
        total: number;
    };
    filters: {
        pelanggan: string;
        pengguna: string;
        jenis: string;
        dari: string;
        sampai: string;
    };
    workspaces: Array<{ id: number; name: string }>;
    users: Array<{ id: number; name: string }>;
    eventGroups: Array<{ value: string; label: string }>;
}

export default function Index({
    logs,
    pagination,
    filters,
    workspaces,
    users,
    eventGroups,
}: ActivityLogsIndexProps) {
    const applyFilter = (next: Partial<typeof filters>) => {
        const merged = { ...filters, ...next };
        const params: Record<string, string> = {};
        if (merged.pelanggan !== '') params.pelanggan = merged.pelanggan;
        if (merged.pengguna !== '') params.pengguna = merged.pengguna;
        if (merged.jenis !== '') params.jenis = merged.jenis;
        if (merged.dari !== '') params.dari = merged.dari;
        if (merged.sampai !== '') params.sampai = merged.sampai;

        router.get('/admin/activity-logs', params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const hasFilter = Object.values(filters).some((v) => v !== '');

    return (
        <AdminLayout title="Log aktivitas" activeTab="activity-logs">
            <div className="mb-5">
                <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.01em]">
                    Log aktivitas
                </h1>
                <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                    Jejak audit kejadian penting: autentikasi, pembayaran, tim, ekspor, dan
                    sesi impersonate.
                </p>
            </div>

            <div className="flex flex-wrap items-end gap-3">
                <div className="w-full sm:w-[190px]">
                    <Select
                        id="log-filter-workspace"
                        label="Pelanggan"
                        value={filters.pelanggan}
                        onChange={(e) => applyFilter({ pelanggan: e.target.value })}
                        options={[
                            { value: '', label: 'Semua pelanggan' },
                            ...workspaces.map((w) => ({ value: String(w.id), label: w.name })),
                        ]}
                    />
                </div>
                <div className="w-full sm:w-[180px]">
                    <Select
                        id="log-filter-user"
                        label="Pengguna"
                        value={filters.pengguna}
                        onChange={(e) => applyFilter({ pengguna: e.target.value })}
                        options={[
                            { value: '', label: 'Semua pengguna' },
                            ...users.map((u) => ({ value: String(u.id), label: u.name })),
                        ]}
                    />
                </div>
                <div className="w-full sm:w-[190px]">
                    <Select
                        id="log-filter-event"
                        label="Jenis kejadian"
                        value={filters.jenis}
                        onChange={(e) => applyFilter({ jenis: e.target.value })}
                        options={[{ value: '', label: 'Semua kejadian' }, ...eventGroups]}
                    />
                </div>
                <div className="w-[150px]">
                    <Input
                        id="log-filter-from"
                        type="date"
                        label="Dari tanggal"
                        value={filters.dari}
                        onChange={(e) => applyFilter({ dari: e.target.value })}
                    />
                </div>
                <div className="w-[150px]">
                    <Input
                        id="log-filter-to"
                        type="date"
                        label="Sampai tanggal"
                        value={filters.sampai}
                        onChange={(e) => applyFilter({ sampai: e.target.value })}
                    />
                </div>
                {hasFilter && (
                    <Button
                        variant="ghost"
                        onClick={() =>
                            applyFilter({
                                pelanggan: '',
                                pengguna: '',
                                jenis: '',
                                dari: '',
                                sampai: '',
                            })
                        }
                    >
                        Reset filter
                    </Button>
                )}
            </div>

            <div className="mt-6">
                {logs.length === 0 ? (
                    <EmptyState message="Belum ada catatan aktivitas yang sesuai filter." />
                ) : (
                    <div className="overflow-x-auto rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)]">
                        <table className="w-full border-collapse text-left">
                            <thead>
                                <tr className="border-b border-[var(--border)] text-[12px] text-[var(--text-muted)]">
                                    <th className="px-4 py-2.5 font-normal">Waktu</th>
                                    <th className="px-4 py-2.5 font-normal">Pelaku</th>
                                    <th className="px-4 py-2.5 font-normal">Pelanggan</th>
                                    <th className="px-4 py-2.5 font-normal">Kejadian</th>
                                    <th className="px-4 py-2.5 font-normal">Keterangan</th>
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
                                                <span className="font-medium text-[var(--text)]">
                                                    {log.actorName}
                                                </span>
                                                {log.isImpersonated && (
                                                    <Chip
                                                        color="var(--danger)"
                                                        fgColor="var(--danger)"
                                                    >
                                                        Impersonate: {log.impersonatorName ?? 'Admin'}
                                                    </Chip>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-[var(--text-muted)]">
                                            {log.workspaceId ? (
                                                <Link
                                                    href={`/admin/activity-logs/${log.workspaceId}`}
                                                    className="underline decoration-[var(--border)] hover:text-[var(--text)]"
                                                >
                                                    {log.workspaceName}
                                                </Link>
                                            ) : (
                                                log.workspaceName
                                            )}
                                        </td>
                                        <td className="px-4 py-3 font-mono text-[12px] text-[var(--text-muted)]">
                                            {log.event}
                                        </td>
                                        <td className="px-4 py-3 text-[var(--text)]">
                                            {log.description}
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
                                        router.get('/admin/activity-logs', {
                                            ...filters,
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
                                        router.get('/admin/activity-logs', {
                                            ...filters,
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
            </div>
        </AdminLayout>
    );
}
