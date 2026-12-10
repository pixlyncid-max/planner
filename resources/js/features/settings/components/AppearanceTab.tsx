import { ThemeSwitch } from '@/Components/domain/ThemeSwitch';

export function AppearanceTab() {
    return (
        <section className="rounded-[var(--r-md)] border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="text-[16px] leading-6 font-medium text-[var(--text)]">
                Tema tampilan
            </h2>
            <p className="mt-1 text-[13px] text-[var(--text-muted)]">
                Pilih tampilan gelap, terang, atau mengikuti pengaturan sistem perangkat Anda.
            </p>
            <div className="mt-4">
                <ThemeSwitch />
            </div>
        </section>
    );
}
