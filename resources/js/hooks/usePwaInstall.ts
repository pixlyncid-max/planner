import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function notifyListeners(): void {
    listeners.forEach((listener) => listener());
}

if (typeof window !== 'undefined') {
    window.addEventListener('beforeinstallprompt', (event) => {
        event.preventDefault();
        deferredPrompt = event as BeforeInstallPromptEvent;
        notifyListeners();
    });

    window.addEventListener('appinstalled', () => {
        deferredPrompt = null;
        notifyListeners();
    });
}

export function usePwaInstall() {
    const [canInstall, setCanInstall] = useState(() => deferredPrompt !== null);

    useEffect(() => {
        const update = () => setCanInstall(deferredPrompt !== null);
        listeners.add(update);
        update();

        return () => {
            listeners.delete(update);
        };
    }, []);

    const promptInstall = async (): Promise<boolean> => {
        if (!deferredPrompt) {
            return false;
        }

        const promptEvent = deferredPrompt;
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        deferredPrompt = null;
        notifyListeners();

        return choice.outcome === 'accepted';
    };

    return { canInstall, promptInstall };
}
