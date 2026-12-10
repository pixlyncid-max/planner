<?php

use Illuminate\Support\Facades\Schedule;

Schedule::command('backup:database')->daily();
Schedule::command('planner:send-subscription-notifications')->daily();
Schedule::command('workspaces:purge')->daily();
Schedule::command('contents:purge-trashed')->daily();
