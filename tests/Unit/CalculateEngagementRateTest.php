<?php

namespace Tests\Unit;

use App\Features\Reports\Actions\CalculateEngagementRate;
use PHPUnit\Framework\TestCase;

class CalculateEngagementRateTest extends TestCase
{
    private CalculateEngagementRate $calculator;

    protected function setUp(): void
    {
        parent::setUp();
        $this->calculator = new CalculateEngagementRate;
    }

    public function test_calculates_using_reach_when_available(): void
    {
        $rate = $this->calculator->handle(
            reach: 1000,
            impressions: 2000,
            likes: 50,
            comments: 10,
            shares: 5,
            saves: 15,
        );

        $this->assertSame(8.0, $rate);
    }

    public function test_falls_back_to_impressions_when_reach_is_null_or_zero(): void
    {
        $fromNull = $this->calculator->handle(
            reach: null,
            impressions: 500,
            likes: 20,
            comments: 5,
            shares: 0,
            saves: 0,
        );
        $fromZero = $this->calculator->handle(
            reach: 0,
            impressions: 500,
            likes: 20,
            comments: 5,
            shares: 0,
            saves: 0,
        );

        $this->assertSame(5.0, $fromNull);
        $this->assertSame(5.0, $fromZero);
    }

    public function test_returns_null_when_both_reach_and_impressions_are_empty_or_zero(): void
    {
        $this->assertNull($this->calculator->handle(null, null, 10, 2, 1, 0));
        $this->assertNull($this->calculator->handle(0, 0, 10, 2, 1, 0));
        $this->assertNull($this->calculator->handle(0, null, 0, 0, 0, 0));
    }

    public function test_handles_zero_interactions_and_large_numbers(): void
    {
        $zero = $this->calculator->handle(1200, 1500, null, null, null, null);
        $this->assertSame(0.0, $zero);

        $large = $this->calculator->handle(10_000_000, 12_000_000, 250_000, 50_000, 25_000, 75_000);
        $this->assertSame(4.0, $large);
    }
}
