<?php

namespace App\Models;

use App\Enums\ContentFormat;
use Database\Factories\ChecklistTemplateFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ChecklistTemplate extends Model
{
    /** @use HasFactory<ChecklistTemplateFactory> */
    use HasFactory;

    public $timestamps = false;

    protected $fillable = [
        'format',
        'label',
        'sort_order',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'format' => ContentFormat::class,
            'sort_order' => 'integer',
        ];
    }
}
