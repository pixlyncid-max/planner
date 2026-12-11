import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { ThemeSwitch } from '@/Components/domain/ThemeSwitch';
import { Mascot } from '@/Components/pixel/Mascot';
import { PixelIcon } from '@/Components/pixel/PixelIcon';
import { useEffects } from '@/hooks/useEffects';
import { useTheme } from '@/hooks/useTheme';

export interface AuthLayoutProps {
    title: string;
    showMascot?: boolean;
    footer?: ReactNode;
    children: ReactNode;
}

export function AuthLayout({
    title,
    showMascot = true,
    footer,
    children,
}: AuthLayoutProps) {
    useTheme();
    useEffects();

    return (
        <>
            <Head title={title} />
            <main className="relative flex min-h-screen flex-col items-center justify-center px-4 py-10">
                <div className="mb-6 flex items-center gap-3">
                    <PixelIcon name="logo-calendar" size={32} />
                    <span className="text-[20px] leading-7 font-semibold tracking-[-0.01em] text-[var(--text)]">
                        Content Planner
                    </span>
                </div>

                <div className="relative w-full max-w-[420px]">
                    {showMascot && (
                        <>
                            <div
                                className="pointer-events-none absolute -top-4 -right-6 hidden md:block"
                                aria-hidden="true"
                            >
                                <PixelIcon name="sparkle" size={24} />
                            </div>
                            <div
                                className="pointer-events-none absolute -bottom-3 -left-24 hidden md:block"
                                aria-hidden="true"
                            >
                                <Mascot pose="mascot-wave" size={128} />
                            </div>
                        </>
                    )}

                    <div className="glass--strong rounded-[var(--r-xl)] p-6 sm:p-7">
                        {children}
                    </div>
                </div>

                {footer && <div className="mt-5 text-center">{footer}</div>}

                <div className="mt-8">
                    <ThemeSwitch />
                </div>
            </main>
        </>
    );
}
