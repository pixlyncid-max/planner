export type TaskStatusValue = 'not_started' | 'in_progress' | 'pending' | 'done';

export interface TaskItem {
    id: number;
    title: string;
    description: string | null;
    status: TaskStatusValue;
    statusLabel: string;
    startDate: string;
    endDate: string;
    isOverdue: boolean;
    overdueDays: number;
    completedAt: string | null;
    accountId: number | null;
    account: {
        id: number;
        name: string;
        platformLabel: string;
        color: string;
    } | null;
    contentId: number | null;
    content: {
        id: number;
        title: string;
    } | null;
    assignedTo: number | null;
    assignee: {
        id: number;
        name: string;
    } | null;
}

export interface TeamMemberOption {
    id: number;
    name: string;
}

export interface TaskContentOption {
    id: number;
    title: string;
}
