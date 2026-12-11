<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;

class UsernameGenerator
{
    /**
     * Generate a unique lowercase username (3-30 chars, [a-z0-9._]) from an email or name.
     */
    public function fromEmail(string $email, ?int $ignoreUserId = null): string
    {
        $localPart = strstr($email, '@', true);
        $base = $localPart !== false ? $localPart : $email;
        $sanitized = strtolower((string) preg_replace('/[^a-z0-9._]/i', '', $base));

        if (strlen($sanitized) < 3) {
            $sanitized = str_pad($sanitized !== '' ? $sanitized : 'user', 3, '0');
        }

        $sanitized = substr($sanitized, 0, 30);
        $candidate = $sanitized;
        $counter = 1;

        while ($this->exists($candidate, $ignoreUserId)) {
            $suffix = '_'.$counter;
            $maxBaseLen = 30 - strlen($suffix);
            $candidate = substr($sanitized, 0, $maxBaseLen).$suffix;
            $counter++;
        }

        return $candidate;
    }

    private function exists(string $username, ?int $ignoreUserId): bool
    {
        $query = DB::table('users')->whereRaw('LOWER(username) = ?', [strtolower($username)]);

        if ($ignoreUserId !== null) {
            $query->where('id', '!=', $ignoreUserId);
        }

        return $query->exists();
    }
}
