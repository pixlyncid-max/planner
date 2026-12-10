<?php

use Illuminate\Support\Facades\Schedule;

Schedule::command('planner:backup')->daily();
Schedule::command('planner:send-subscription-notifications')->daily();
Schedule::command('workspaces:purge')->daily();
