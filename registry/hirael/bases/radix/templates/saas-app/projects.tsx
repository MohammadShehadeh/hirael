'use client';

import * as React from 'react';
import { CalendarDays, MessageSquare } from 'lucide-react';

import { cn } from '@/lib/utils';
import { AvatarStack, AvatarStackItem } from '@/registry/hirael/bases/radix/components/avatar-stack';
import {
  Kanban,
  KanbanCard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanColumnCount,
  KanbanColumnHeader,
  KanbanColumnTitle,
  KanbanEmpty,
  type KanbanValue,
} from '@/registry/hirael/bases/radix/components/kanban';
import { SegmentedControl, SegmentedControlItem } from '@/registry/hirael/bases/radix/components/segmented-control';
import { Badge } from '@/registry/hirael/bases/radix/ui/badge';
import { Progress } from '@/registry/hirael/bases/radix/ui/progress';

import { BOARD_COLUMNS, INITIAL_BOARD, TASKS, type Task, type TaskPriority } from './data';

const PRIORITY_LABELS: Record<TaskPriority, string> = { high: 'High', medium: 'Medium', low: 'Low' };
const PRIORITY_DOT: Record<TaskPriority, string> = {
  high: 'bg-destructive',
  medium: 'bg-warning',
  low: 'bg-muted-foreground/50',
};

const ME = 'MS';

type Scope = 'all' | 'mine';

const isScope = (value: string): value is Scope => value === 'all' || value === 'mine';

interface TaskCardProps {
  id: string;
  task: Task;
  isDimmed: boolean;
}

const TaskCard = ({ id, task, isDimmed }: TaskCardProps) => (
  <KanbanCard id={id}>
    <div className={cn('flex flex-col gap-2 transition-opacity', isDimmed && 'opacity-40')}>
      <div className="flex items-center justify-between gap-2">
        <Badge variant="outline">{task.tag}</Badge>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span aria-hidden className={cn('size-1.5 rounded-full', PRIORITY_DOT[task.priority])} />
          {PRIORITY_LABELS[task.priority]}
        </span>
      </div>
      <p className="leading-snug font-medium">{task.title}</p>
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <CalendarDays aria-hidden className="size-3.5" />
            {task.due}
          </span>
          <span className="flex items-center gap-1">
            <MessageSquare aria-hidden className="size-3.5" />
            <span className="tabular-nums">{task.comments}</span>
          </span>
        </span>
        <AvatarStack size="sm">
          {task.assignees.map((initials) => (
            <AvatarStackItem key={initials}>{initials}</AvatarStackItem>
          ))}
        </AvatarStack>
      </div>
    </div>
  </KanbanCard>
);

interface SprintSummaryProps {
  board: KanbanValue;
}

const SprintSummary = ({ board }: SprintSummaryProps) => {
  const total = Object.values(board).reduce((sum, ids) => sum + ids.length, 0);
  const done = board.done?.length ?? 0;

  return (
    <div className="flex min-w-56 flex-1 flex-col gap-1.5">
      <div className="flex justify-between gap-2 text-sm">
        <span className="font-medium">Sprint 14</span>
        <span className="text-muted-foreground tabular-nums">
          {done} of {total} done
        </span>
      </div>
      <Progress value={total === 0 ? 0 : (done / total) * 100} aria-label="Sprint progress" />
    </div>
  );
};

export const Projects = () => {
  const [board, setBoard] = React.useState<KanbanValue>(INITIAL_BOARD);
  const [scope, setScope] = React.useState<Scope>('all');

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-4">
        <SprintSummary board={board} />
        <SegmentedControl
          size="sm"
          aria-label="Show tasks"
          value={scope}
          onValueChange={(next) => isScope(next) && setScope(next)}
        >
          <SegmentedControlItem value="all">Everyone</SegmentedControlItem>
          <SegmentedControlItem value="mine">Assigned to me</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[56rem]">
          <Kanban value={board} onValueChange={setBoard}>
            {BOARD_COLUMNS.map((column) => (
              <KanbanColumn key={column.id} id={column.id}>
                <KanbanColumnHeader>
                  <KanbanColumnTitle>{column.title}</KanbanColumnTitle>
                  <KanbanColumnCount />
                </KanbanColumnHeader>
                <KanbanColumnContent>
                  {(ids) => (
                    <>
                      {ids.map((id) => (
                        <TaskCard
                          key={id}
                          id={id}
                          task={TASKS[id]}
                          isDimmed={scope === 'mine' && !TASKS[id].assignees.includes(ME)}
                        />
                      ))}
                      <KanbanEmpty>Drop a task here</KanbanEmpty>
                    </>
                  )}
                </KanbanColumnContent>
              </KanbanColumn>
            ))}
          </Kanban>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Drag a card to move it, or focus it, press Space and use the arrow keys.
      </p>
    </div>
  );
};
