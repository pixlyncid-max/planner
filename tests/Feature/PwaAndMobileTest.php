<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\File;
use Tests\TestCase;

class PwaAndMobileTest extends TestCase
{
    public function test_pwa_manifest_is_valid_json_with_required_fields_and_icons(): void
    {
        $manifestPath = public_path('manifest.webmanifest');
        $this->assertFileExists($manifestPath);

        $manifest = json_decode((string) File::get($manifestPath), true);
        $this->assertIsArray($manifest);
        $this->assertSame('Content Planner', $manifest['name'] ?? null);
        $this->assertSame('standalone', $manifest['display'] ?? null);
        $this->assertSame('/dashboard', $manifest['start_url'] ?? null);
        $this->assertNotEmpty($manifest['theme_color'] ?? null);
        $this->assertNotEmpty($manifest['background_color'] ?? null);

        $icons = $manifest['icons'] ?? [];
        $this->assertNotEmpty($icons);

        $purposes = collect($icons)->pluck('purpose')->all();
        $this->assertContains('any', $purposes);
        $this->assertContains('maskable', $purposes);

        foreach ($icons as $icon) {
            $relative = ltrim((string) ($icon['src'] ?? ''), '/');
            $this->assertFileExists(public_path($relative));
        }
    }

    public function test_offline_route_renders_offline_page_with_retry_button(): void
    {
        $this->get('/offline')
            ->assertOk()
            ->assertSee('Tidak ada koneksi. Coba lagi')
            ->assertSee('Coba lagi');
    }

    public function test_service_worker_does_not_cache_user_data_routes(): void
    {
        $swPath = public_path('sw.js');
        $this->assertFileExists($swPath);

        $sw = (string) File::get($swPath);

        $this->assertStringContainsString('/offline', $sw);
        $this->assertStringContainsString('X-Inertia', $sw);
        $this->assertStringContainsString('/dashboard', $sw);
        $this->assertStringContainsString('/konten', $sw);
        $this->assertStringContainsString('/data/', $sw);
        $this->assertStringContainsString("no-store", $sw);
    }
}
