<?php

namespace App\Features\Team\Controllers;

use App\Enums\Role;
use App\Features\Team\Actions\AddTeamMember;
use App\Features\Team\Actions\RemoveTeamMember;
use App\Features\Team\Actions\ResetMemberPassword;
use App\Features\Team\Actions\ToggleMemberStatus;
use App\Features\Team\Actions\UpdateTeamMember;
use App\Features\Team\Requests\ResetMemberPasswordRequest;
use App\Features\Team\Requests\StoreTeamMemberRequest;
use App\Features\Team\Requests\UpdateTeamMemberRequest;
use App\Features\Team\Resources\TeamMemberResource;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Workspace;
use App\Support\PlanLimits;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TeamController extends Controller
{
    public function index(Request $request, PlanLimits $planLimits): Response
    {
        $workspace = $request->user()->workspace()->with('plan')->firstOrFail();
        $this->authorize('manageTeam', $workspace);

        $members = User::query()
            ->where('workspace_id', $workspace->id)
            ->where('role', Role::Member->value)
            ->orderBy('name')
            ->get();

        $used = $members->count();
        $quota = $planLimits->memberQuota($workspace);

        return Inertia::render('Team/Index', [
            'members' => TeamMemberResource::collection($members)->resolve($request),
            'quota' => [
                'used' => $used,
                'limit' => $quota,
                'canAdd' => $used < $quota,
                'limitMessage' => $planLimits->memberLimitMessage(),
            ],
            'adminContact' => $planLimits->adminContact(),
        ]);
    }

    public function store(StoreTeamMemberRequest $request, AddTeamMember $action): RedirectResponse
    {
        $workspace = $request->user()->workspace()->with('plan')->firstOrFail();
        $this->authorize('manageTeam', $workspace);

        $action->handle($request->user(), $workspace, $request->validated());

        return back()->with('success', 'Anggota ditambahkan');
    }

    public function update(
        UpdateTeamMemberRequest $request,
        User $member,
        UpdateTeamMember $action,
    ): RedirectResponse {
        $workspace = $request->user()->workspace()->with('plan')->firstOrFail();
        $this->authorize('manageTeam', $workspace);
        $this->ensureMemberInWorkspace($member, $workspace);

        $action->handle($member, $request->validated('name'));

        return back()->with('success', 'Anggota diperbarui');
    }

    public function resetPassword(
        ResetMemberPasswordRequest $request,
        User $member,
        ResetMemberPassword $action,
    ): RedirectResponse {
        $workspace = $request->user()->workspace()->with('plan')->firstOrFail();
        $this->authorize('manageTeam', $workspace);
        $this->ensureMemberInWorkspace($member, $workspace);

        $action->handle($request->user(), $member, $request->validated('password'));

        return back()->with('success', 'Kata sandi direset');
    }

    public function toggleActive(
        Request $request,
        User $member,
        ToggleMemberStatus $action,
    ): RedirectResponse {
        $workspace = $request->user()->workspace()->with('plan')->firstOrFail();
        $this->authorize('manageTeam', $workspace);
        $this->ensureMemberInWorkspace($member, $workspace);

        $nextActive = $action->handle($request->user(), $member);

        return back()->with('success', $nextActive ? 'Anggota diaktifkan' : 'Anggota dinonaktifkan');
    }

    public function destroy(
        Request $request,
        User $member,
        RemoveTeamMember $action,
    ): RedirectResponse {
        $workspace = $request->user()->workspace()->with('plan')->firstOrFail();
        $this->authorize('manageTeam', $workspace);
        $this->ensureMemberInWorkspace($member, $workspace);

        $action->handle($request->user(), $member);

        return back()->with('success', 'Anggota dihapus');
    }

    private function ensureMemberInWorkspace(User $member, Workspace $workspace): void
    {
        abort_if(
            $member->workspace_id !== $workspace->id || $member->role !== Role::Member,
            404,
        );
    }
}
