import type { AdminContact, PlanInfo } from '@/features/accounts/components/AccountsTab';
import { buildAdminContactHref } from '@/features/accounts/components/AccountsTab';
import { formatIndonesianDate } from '@/utils/date';

interface PlanTabProps {
    planInfo: PlanInfo;
    adminContact: AdminContact;
}

export function PlanTab({ planInfo, adminContact }: PlanTabProps) {
    const contactHref = buildAdminContactHref(adminContact);

    return (
        <section className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="text-[16px] leading-6 font-medium text-[var(--text)]">
                Paket langganan
            </h2>

            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                    <dt className="text-[12px] text-[var(--text-muted)]">Paket saat ini</dt>
                    <dd className="mt-0.5 text-[14px] font-medium text-[var(--text)]">
                        {planInfo.name} ({planInfo.cycleLabel})
                    </dd>
                </div>

                <div>
                    <dt className="text-[12px] text-[var(--text-muted)]">Masa aktif</dt>
                    <dd className="mt-0.5 text-[14px] font-medium text-[var(--text)] tabular-nums">
                        {planInfo.expiresOn ? formatIndonesianDate(planInfo.expiresOn) : 'Belum diatur'}
                    </dd>
                </div>

                <div>
                    <dt className="text-[12px] text-[var(--text-muted)]">Pemakaian akun</dt>
                    <dd className="mt-0.5 text-[14px] font-medium text-[var(--text)] tabular-nums">
                        {planInfo.accountsUsed} dari{' '}
                        {planInfo.accountsLimit === null ? 'tak terbatas' : `${planInfo.accountsLimit} akun`}
                    </dd>
                </div>

                <div>
                    <dt className="text-[12px] text-[var(--text-muted)]">Pemakaian konten</dt>
                    <dd className="mt-0.5 text-[14px] font-medium text-[var(--text)] tabular-nums">
                        {planInfo.contentsUsed ?? 0} dari{' '}
                        {planInfo.contentsLimit === null || planInfo.contentsLimit === undefined
                            ? 'tak terbatas'
                            : `${planInfo.contentsLimit} konten aktif`}
                    </dd>
                </div>
            </dl>

            {contactHref && (
                <div className="mt-5 border-t border-[var(--border)] pt-4">
                    <a
                        href={contactHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 items-center rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--surface-hover)] px-3 text-[13px] font-medium text-[var(--text)] hover:border-[var(--border-strong)]"
                    >
                        Hubungi admin untuk upgrade atau perpanjang
                    </a>
                </div>
            )}
        </section>
    );
}
