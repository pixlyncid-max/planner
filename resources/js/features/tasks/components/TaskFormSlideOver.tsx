import { router, useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/Components/ui/Button';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import { Select } from '@/Components/ui/Select';
import { SlideOver } from '@/Components/ui/SlideOver';
import { Textarea } from '@/Components/ui/Textarea';
import type {
    TaskContentOption,
    TaskItem,
    TaskStatusValue,
    TeamMemberOption,
} from '@/features/tasks/types/task';
import type { SidebarAccount } from '@/types/domain';

interface TaskFormSlideOverProps {
    isOpen: boolean;
    task: TaskItem | null;
    defaultAccountId: number | null;
    accounts: SidebarAccount[];
    contentsOptions: TaskContentOption[];
    teamMembers: TeamMemberOption[];
    hasTeam: boolean;
    isReadOnly: boolean;
    onClose: () => void;
}

const STATUS_OPTIONS: Array<{ value: TaskStatusValue; label: string }> = [
    { value: 'not_started', label: 'Belum mulai' },
    { value: 'in_progress', label: 'Berjalan' },
    { value: 'pending', label: 'Tertunda' },
    { value: 'done', label: 'Selesai' },
];

export function TaskFormSlideOver({
    isOpen,
    task,
    defaultAccountId,
    accounts,
    contentsOptions,
    teamMembers,
    hasTeam,
    isReadOnly,
    onClose,
}: TaskFormSlideOverProps) {
    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [contentSearch, setContentSearch] = useState('');

    const today = new Date().toISOString().slice(0, 10);

    const form = useForm({
        title: '',
        description: '',
        start_date: today,
        end_date: today,
        status: 'not_started' as TaskStatusValue,
        account_id: defaultAccountId ? String(defaultAccountId) : '',
        content_id: '',
        assigned_to: '',
    });

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        setContentSearch('');

        if (task) {
            form.setData({
                title: task.title,
                description: task.description ?? '',
                start_date: task.startDate,
                end_date: task.endDate,
                status: task.status,
                account_id: task.accountId ? String(task.accountId) : '',
                content_id: task.contentId ? String(task.contentId) : '',
                assigned_to: task.assignedTo ? String(task.assignedTo) : '',
            });
        } else {
            form.setData({
                title: '',
                description: '',
                start_date: today,
                end_date: today,
                status: 'not_started',
                account_id: defaultAccountId ? String(defaultAccountId) : '',
                content_id: '',
                assigned_to: '',
            });
        }
        form.clearErrors();
    }, [isOpen, task, defaultAccountId]);

    const filteredContents = useMemo(() => {
        const term = contentSearch.trim().toLowerCase();
        if (term === '') {
            return contentsOptions;
        }
        return contentsOptions.filter(
            (item) =>
                item.title.toLowerCase().includes(term) ||
                String(item.id) === form.data.content_id,
        );
    }, [contentsOptions, contentSearch, form.data.content_id]);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.transform((data) => ({
            title: data.title,
            description: data.description.trim() || null,
            start_date: data.start_date,
            end_date: data.end_date,
            status: data.status,
            account_id: data.account_id === '' ? null : Number(data.account_id),
            content_id: data.content_id === '' ? null : Number(data.content_id),
            assigned_to: hasTeam && data.assigned_to !== '' ? Number(data.assigned_to) : null,
        }));

        if (task) {
            form.put(`/tasks/${task.id}`, {
                preserveScroll: true,
                onSuccess: () => onClose(),
            });
            return;
        }

        form.post('/tasks', {
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    };

    const handleDelete = () => {
        if (!task) {
            return;
        }

        router.delete(`/tasks/${task.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setConfirmDeleteOpen(false);
                onClose();
            },
        });
    };

    return (
        <>
            <SlideOver
                isOpen={isOpen}
                onClose={onClose}
                title={task ? 'Ubah tugas' : 'Tugas baru'}
                footer={
                    <div className="flex w-full items-center justify-between gap-2">
                        {!isReadOnly && (
                            <Button
                                type="submit"
                                form="task-form"
                                variant="primary"
                                loading={form.processing}
                            >
                                Simpan tugas
                            </Button>
                        )}
                        {task && !isReadOnly && (
                            <Button variant="danger" onClick={() => setConfirmDeleteOpen(true)}>
                                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                                <span>Hapus</span>
                            </Button>
                        )}
                    </div>
                }
            >
                <form id="task-form" onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Judul tugas"
                        value={form.data.title}
                        onChange={(e) => form.setData('title', e.target.value)}
                        error={form.errors.title}
                        disabled={isReadOnly}
                        placeholder="Contoh: Susun kalender konten Januari"
                    />

                    <Textarea
                        label="Deskripsi"
                        value={form.data.description}
                        onChange={(e) => form.setData('description', e.target.value)}
                        error={form.errors.description}
                        disabled={isReadOnly}
                        placeholder="Rincian pekerjaan (opsional)"
                    />

                    <div className="grid gap-3 sm:grid-cols-2">
                        <Input
                            type="date"
                            label="Tanggal mulai"
                            value={form.data.start_date}
                            onChange={(e) => form.setData('start_date', e.target.value)}
                            error={form.errors.start_date}
                            disabled={isReadOnly}
                        />
                        <Input
                            type="date"
                            label="Tanggal selesai"
                            value={form.data.end_date}
                            onChange={(e) => form.setData('end_date', e.target.value)}
                            error={form.errors.end_date}
                            disabled={isReadOnly}
                        />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                        <Select
                            label="Status"
                            value={form.data.status}
                            onChange={(e) =>
                                form.setData('status', e.target.value as TaskStatusValue)
                            }
                            error={form.errors.status}
                            disabled={isReadOnly}
                        >
                            {STATUS_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </Select>

                        <Select
                            label="Akun terkait (opsional)"
                            value={form.data.account_id}
                            onChange={(e) => form.setData('account_id', e.target.value)}
                            error={form.errors.account_id}
                            disabled={isReadOnly}
                        >
                            <option value="">Tidak terkait akun</option>
                            {accounts.map((acc) => (
                                <option key={acc.id} value={acc.id}>
                                    {acc.name} ({acc.platformLabel})
                                </option>
                            ))}
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Input
                            type="search"
                            isSearch
                            label="Konten terkait (opsional)"
                            value={contentSearch}
                            onChange={(e) => setContentSearch(e.target.value)}
                            onClear={() => setContentSearch('')}
                            placeholder="Cari judul konten..."
                            disabled={isReadOnly}
                        />
                        <Select
                            aria-label="Pilih konten terkait"
                            value={form.data.content_id}
                            onChange={(e) => form.setData('content_id', e.target.value)}
                            error={form.errors.content_id}
                            disabled={isReadOnly}
                        >
                            <option value="">Tidak terkait konten</option>
                            {filteredContents.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.title}
                                </option>
                            ))}
                        </Select>
                    </div>

                    {hasTeam && (
                        <Select
                            label="Penanggung jawab"
                            value={form.data.assigned_to}
                            onChange={(e) => form.setData('assigned_to', e.target.value)}
                            error={form.errors.assigned_to}
                            disabled={isReadOnly}
                        >
                            <option value="">Belum ditugaskan</option>
                            {teamMembers.map((member) => (
                                <option key={member.id} value={member.id}>
                                    {member.name}
                                </option>
                            ))}
                        </Select>
                    )}
                </form>
            </SlideOver>

            <Modal
                isOpen={confirmDeleteOpen}
                onClose={() => setConfirmDeleteOpen(false)}
                title="Hapus tugas?"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setConfirmDeleteOpen(false)}>
                            Batal
                        </Button>
                        <Button variant="danger" onClick={handleDelete}>
                            Hapus tugas
                        </Button>
                    </>
                }
            >
                <p className="text-[13px] text-[var(--text-muted)]">
                    Tugas "{task?.title}" akan dihapus secara permanen.
                </p>
            </Modal>
        </>
    );
}
