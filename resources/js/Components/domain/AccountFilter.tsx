import { router } from '@inertiajs/react';
import { Dropdown } from '@/Components/ui/Dropdown';
import type { DropdownOption } from '@/Components/ui/Dropdown';
import type { SidebarAccount } from '@/types/domain';

export interface AccountFilterProps {
    accounts: SidebarAccount[];
    activeAccountId: number | null;
    onChange?: (accountId: number | null) => void;
    className?: string;
}

export function AccountFilter({
    accounts,
    activeAccountId,
    onChange,
    className = '',
}: AccountFilterProps) {
    const options: DropdownOption[] = [
        {
            value: '',
            label: 'Semua akun',
        },
        ...accounts.map((account) => ({
            value: String(account.id),
            label: `${account.name} (${account.platformLabel})`,
            leading: (
                <span
                    className="inline-block h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: account.color }}
                    aria-hidden="true"
                />
            ),
        })),
    ];

    const handleChange = (rawValue: string) => {
        const nextId = rawValue === '' ? null : Number(rawValue);

        if (onChange) {
            onChange(nextId);
            return;
        }

        if (typeof window === 'undefined') {
            return;
        }

        const url = new URL(window.location.href);
        if (nextId === null) {
            url.searchParams.delete('akun');
        } else {
            url.searchParams.set('akun', String(nextId));
        }

        router.get(
            `${url.pathname}${url.search}`,
            {},
            { preserveState: true, preserveScroll: true },
        );
    };

    return (
        <Dropdown
            ariaLabel="Filter akun"
            options={options}
            value={activeAccountId === null ? '' : String(activeAccountId)}
            onChange={handleChange}
            align="right"
            className={`min-w-[180px] ${className}`}
        />
    );
}
