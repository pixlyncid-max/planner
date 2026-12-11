import { Head, router, usePage } from '@inertiajs/react';
import { Check, Clock, Megaphone } from 'lucide-react';
import { Button } from '@/Components/ui/Button';
import { EmptyState } from '@/Components/ui/EmptyState';
import { GlassCard } from '@/Components/ui/GlassCard';
import { CustomerAppLayout } from '@/Layouts/CustomerAppLayout';
import type { NotificationEntry, PageProps } from '@/types';

interface NotificationsIndexProps {
    notificationsList: NotificationEntry[];
}

export default function Index({ notificationsList }: NotificationsIndexProps) {
    const { subscription } = usePage<PageProps>().props;
    const isReadOnly = Boolean(subscription?.isReadOnly);
    const hasUnread = notificationsList.some((n) => n.readAt === null);

    return (
        <>
            <Head title="Pemberitahuan" />
            <CustomerAppLayout
                title="Pemberitahuan"
                showAccountFilter={false}
                headerActions={
                    hasUnread && !isReadOnly ? (
                        <Button
                            variant="secondary"
                            onClick={() => router.post('/pemberitahuan/baca-semua')}
                        >
                            <Check className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                            <span>Tandai semua dibaca</span>
                        </Button>
                    ) : undefined
                }
            >
                <div className="max-w-[720px]">
                    {notificationsList.length === 0 ? (
                        <GlassCard>
                            <EmptyState
                                pose="mascot-sleepy"
                                message="Belum ada pemberitahuan. Pengumuman admin dan pengingat masa aktif akan muncul di sini."
                                actionLabel="Kembali ke Dashboard"
                                onAction={() => router.get('/dashboard')}
                            />
                        </GlassCard>
                    ) : (
                        <GlassCard className="p-0 overflow-hidden">
                        <ul className="divide-y divide-[var(--border)]">
                            {notificationsList.map((item) => {
                                const Icon = item.kind.startsWith('subscription')
                                    ? Clock
                                    : Megaphone;
                                const unread = item.readAt === null;

                                return (
                                    <li
                                        key={item.id}
                                        className={`flex items-start justify-between gap-3 px-4 py-3.5 ${
                                            unread
                                                ? 'border-l-[3px] border-l-[var(--accent)] bg-[var(--bg)]'
                                                : ''
                                        }`}
                                    >
                                        <div className="flex min-w-0 items-start gap-3">
                                            <Icon
                                                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]"
                                                strokeWidth={1.5}
                                                aria-hidden="true"
                                            />
                                            <div className="min-w-0">
                                                <p className="text-[14px] font-medium text-[var(--text)]">
                                                    {item.title}
                                                </p>
                                                {item.body && (
                                                    <p className="mt-0.5 text-[13px] text-[var(--text-muted)]">
                                                        {item.body}
                                                    </p>
                                                )}
                                                <p className="mt-1 text-[12px] text-[var(--text-faint)]">
                                                    {item.relativeTime}
                                                </p>
                                            </div>
                                        </div>

                                        {unread && !isReadOnly && (
                                            <Button
                                                variant="ghost"
                                                onClick={() =>
                                                    router.post(`/pemberitahuan/${item.id}/baca`, {}, { preserveScroll: true })
                                                }
                                            >
                                                Tandai dibaca
                                            </Button>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                        </GlassCard>
                    )}
                </div>
            </CustomerAppLayout>
        </>
    );
}
