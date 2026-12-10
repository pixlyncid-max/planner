<?php

use Illuminate\Support\Facades\Schedule;

Schedule::command('planner:backup')->daily();
