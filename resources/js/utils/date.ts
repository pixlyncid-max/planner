const MONTHS_ID = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
];

/**
 * Format YYYY-MM-DD as "08 Des 2026".
 */
export function formatIndonesianDate(isoDate: string | null): string {
    if (!isoDate) {
        return '—';
    }

    const parts = isoDate.split('-');
    if (parts.length !== 3) {
        return isoDate;
    }

    const year = parts[0];
    const monthIndex = Number.parseInt(parts[1], 10) - 1;
    const day = parts[2].padStart(2, '0');
    const monthLabel = MONTHS_ID[monthIndex] ?? parts[1];

    return `${day} ${monthLabel} ${year}`;
}

/**
 * Format YYYY-MM-DD as "08 Des".
 */
export function formatShortIndonesianDate(isoDate: string | null): string {
    if (!isoDate) {
        return '';
    }

    const parts = isoDate.split('-');
    if (parts.length !== 3) {
        return isoDate;
    }

    const monthIndex = Number.parseInt(parts[1], 10) - 1;
    const day = parts[2].padStart(2, '0');
    const monthLabel = MONTHS_ID[monthIndex] ?? parts[1];

    return `${day} ${monthLabel}`;
}
