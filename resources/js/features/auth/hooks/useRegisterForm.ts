import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export function formatRedeemCodeInput(raw: string): string {
    const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const body = clean.startsWith('CP') ? clean.slice(2) : clean;
    const truncated = body.slice(0, 12);

    if (truncated.length === 0) {
        return '';
    }

    const parts = truncated.match(/.{1,4}/g) ?? [];
    return `CP-${parts.join('-')}`;
}

export function evaluatePasswordStrength(password: string): {
    label: string;
    score: number;
    color: string;
} {
    if (password.length === 0) {
        return { label: '', score: 0, color: 'var(--border)' };
    }

    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    if (score <= 1) {
        return { label: 'Lemah', score: 25, color: 'var(--danger)' };
    }
    if (score === 2) {
        return { label: 'Cukup', score: 50, color: 'var(--status-production)' };
    }
    if (score === 3) {
        return { label: 'Baik', score: 75, color: 'var(--status-review)' };
    }

    return { label: 'Kuat', score: 100, color: 'var(--accent)' };
}

export function useUsernameAvailability(username: string, enabled: boolean) {
    const [status, setStatus] = useState<{
        checking: boolean;
        available: boolean | null;
        message: string;
    }>({ checking: false, available: null, message: '' });

    useEffect(() => {
        const trimmed = username.trim().toLowerCase();
        if (!enabled || trimmed.length < 3) {
            setStatus({ checking: false, available: null, message: '' });
            return;
        }

        setStatus((prev) => ({ ...prev, checking: true }));
        const timer = window.setTimeout(async () => {
            try {
                const res = await fetch(
                    `/daftar/cek-username?username=${encodeURIComponent(trimmed)}`,
                    { headers: { Accept: 'application/json' } },
                );
                if (!res.ok) {
                    setStatus({ checking: false, available: null, message: '' });
                    return;
                }
                const json = (await res.json()) as {
                    available: boolean;
                    message: string;
                };
                setStatus({
                    checking: false,
                    available: json.available,
                    message: json.message,
                });
            } catch {
                setStatus({ checking: false, available: null, message: '' });
            }
        }, 350);

        return () => window.clearTimeout(timer);
    }, [username, enabled]);

    return status;
}

export function clearVerifiedRedeemCode() {
    router.post('/daftar/ganti-kode', {}, { preserveScroll: true });
}
