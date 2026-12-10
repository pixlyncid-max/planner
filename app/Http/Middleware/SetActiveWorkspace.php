<?php

namespace App\Http\Middleware;

use App\Support\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class SetActiveWorkspace
{
    public function __construct(private readonly TenantContext $tenantContext) {}

    public function handle(Request $request, Closure $next): Response
    {
        $user = Auth::user();

        if ($user === null) {
            $this->tenantContext->clear();
        } elseif ($user->isAdmin() && $user->workspace_id === null) {
            $this->tenantContext->set(null);
            $this->tenantContext->bypass(true);
        } elseif ($user->workspace_id !== null) {
            $this->tenantContext->bypass(false);
            $this->tenantContext->set((int) $user->workspace_id);
        } else {
            $this->tenantContext->bypass(false);
            $this->tenantContext->set(0);
        }

        return $next($request);
    }
}
