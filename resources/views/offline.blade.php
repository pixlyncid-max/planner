<!DOCTYPE html>
<html lang="id" data-theme="dark">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        <meta name="theme-color" content="#0B1210">
        <title>Offline — Content Planner</title>
        <script>
            (function () {
                try {
                    var pref = window.localStorage.getItem('planner.theme_pref') || 'system';
                    var dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                    document.documentElement.dataset.theme = pref === 'system' ? (dark ? 'dark' : 'light') : pref;
                } catch (e) {}
            })();
        </script>
        <style>
            :root {
                --bg: #0b1210;
                --surface: rgba(18, 29, 25, 0.86);
                --border: rgba(46, 229, 157, 0.22);
                --text: #ecfff6;
                --text-muted: #9ec2b2;
                --accent: #2ee59d;
                --accent-text: #041d13;
            }
            html[data-theme="light"] {
                --bg: #f3faf6;
                --surface: rgba(255, 255, 255, 0.9);
                --border: rgba(11, 138, 90, 0.18);
                --text: #0d1f18;
                --text-muted: #4b695c;
                --accent: #0b8a5a;
                --accent-text: #ffffff;
            }
            * { box-sizing: border-box; }
            body {
                margin: 0;
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 24px;
                background: var(--bg);
                color: var(--text);
                font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            }
            .card {
                width: 100%;
                max-width: 380px;
                border-radius: 18px;
                border: 1px solid var(--border);
                background: var(--surface);
                padding: 32px 24px;
                text-align: center;
            }
            .mascot {
                width: 80px;
                height: 80px;
                margin: 0 auto 18px;
                border-radius: 16px;
                border: 1px dashed var(--border);
                display: flex;
                align-items: center;
                justify-content: center;
                image-rendering: pixelated;
            }
            h1 {
                margin: 0 0 8px;
                font-size: 18px;
                line-height: 24px;
                font-weight: 600;
            }
            p {
                margin: 0 0 22px;
                font-size: 14px;
                line-height: 20px;
                color: var(--text-muted);
            }
            button {
                min-height: 44px;
                width: 100%;
                border: 0;
                border-radius: 10px;
                background: var(--accent);
                color: var(--accent-text);
                font-size: 14px;
                font-weight: 600;
                cursor: pointer;
                padding: 10px 18px;
            }
        </style>
    </head>
    <body>
        <main class="card">
            <div class="mascot" aria-hidden="true">
                <img src="/pixel/logo-calendar.png" alt="" width="56" height="56" style="image-rendering: pixelated;" />
            </div>
            <h1>Tidak ada koneksi</h1>
            <p>Tidak ada koneksi. Coba lagi setelah perangkat Anda terhubung ke internet.</p>
            <button type="button" onclick="window.location.reload()">Coba lagi</button>
        </main>
    </body>
</html>
