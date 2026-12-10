<?php

return [
    'mysqldump_path' => env('BACKUP_MYSQLDUMP_PATH', 'mysqldump'),
    'keep_files' => (int) env('BACKUP_KEEP_FILES', 14),
    'path' => storage_path('app/backups'),
];
