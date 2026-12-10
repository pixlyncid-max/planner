<?php

namespace App\Features\Reports\Actions;

class CalculateEngagementRate
{
    /**
     * Calculate engagement rate: (likes + comments + shares + saves) / reach * 100.
     * Falls back to impressions if reach is null or 0; returns null if both are missing/zero.
     */
    public function handle(
        ?int $reach,
        ?int $impressions,
        ?int $likes,
        ?int $comments,
        ?int $shares,
        ?int $saves,
    ): ?float {
        $denominator = ($reach !== null && $reach > 0)
            ? $reach
            : (($impressions !== null && $impressions > 0) ? $impressions : null);

        if ($denominator === null) {
            return null;
        }

        $interactions = max(0, (int) $likes)
            + max(0, (int) $comments)
            + max(0, (int) $shares)
            + max(0, (int) $saves);

        return round(($interactions / $denominator) * 100, 2);
    }
}
