import { Link } from '@inertiajs/react';

export function OnboardingCard() {
    const steps = [
        { num: '1', label: 'Tambah akun media sosial', href: '/pengaturan' },
        { num: '2', label: 'Tambah konten pertama', href: '/konten' },
        { num: '3', label: 'Isi report performa', href: '/report' },
    ];

    return (
        <section className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-4">
            <h2 className="text-[14px] leading-5 font-semibold text-[var(--text)]">
                Mulai di sini
            </h2>
            <p className="mt-0.5 text-[13px] text-[var(--text-muted)]">
                Tiga langkah singkat untuk mulai merencanakan dan memantau konten Anda.
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {steps.map((step) => (
                    <Link
                        key={step.num}
                        href={step.href}
                        className="flex items-center gap-2.5 rounded-[var(--r-sm)] border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-[13px] font-medium text-[var(--text)] transition-colors duration-[var(--dur-fast)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)]"
                    >
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--surface-active)] text-[12px] font-semibold tabular-nums">
                            {step.num}
                        </span>
                        <span>{step.label}</span>
                    </Link>
                ))}
            </div>
        </section>
    );
}
