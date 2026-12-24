'use client';

import * as React from 'react';
import { Archive, ArchiveRestore, Check, ChevronLeft, Copy, Link2, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from '@/registry/hirael/bases/radix/ui/avatar';
import { Badge } from '@/registry/hirael/bases/radix/ui/badge';
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/registry/hirael/bases/radix/ui/breadcrumb';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/registry/hirael/bases/radix/ui/dropdown-menu';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from '@/registry/hirael/bases/radix/ui/empty';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/registry/hirael/bases/radix/ui/field';
import { Input } from '@/registry/hirael/bases/radix/ui/input';

type DetailHeaderProps = React.ComponentProps<'header'>;

const DetailHeader = ({ className, ...props }: DetailHeaderProps) => {
  return <header data-slot="detail-header" className={cn('flex flex-col gap-5', className)} {...props} />;
};

type DetailHeaderBackProps = React.ComponentProps<'a'>;

/** Parent link that stands in for the breadcrumb on small screens. */
const DetailHeaderBack = ({ className, children, ...props }: DetailHeaderBackProps) => {
  return (
    <a
      data-slot="detail-header-back"
      className={cn(
        'inline-flex w-fit items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground',
        className,
      )}
      {...props}
    >
      <ChevronLeft aria-hidden className="size-4 rtl:rotate-180" />
      {children}
    </a>
  );
};

type DetailHeaderRowProps = React.ComponentProps<'div'>;

const DetailHeaderRow = ({ className, ...props }: DetailHeaderRowProps) => {
  return (
    <div
      data-slot="detail-header-row"
      className={cn('flex flex-col gap-4 md:flex-row md:items-start md:justify-between md:gap-8', className)}
      {...props}
    />
  );
};

type DetailHeaderContentProps = React.ComponentProps<'div'>;

const DetailHeaderContent = ({ className, ...props }: DetailHeaderContentProps) => {
  return <div data-slot="detail-header-content" className={cn('flex min-w-0 flex-col gap-2', className)} {...props} />;
};

type DetailHeaderTitleProps = React.ComponentProps<'h1'>;

const DetailHeaderTitle = ({ className, ...props }: DetailHeaderTitleProps) => {
  return (
    <h1
      data-slot="detail-header-title"
      className={cn('text-2xl font-semibold tracking-tight text-balance sm:text-3xl', className)}
      {...props}
    />
  );
};

type DetailHeaderStatusTone = 'success' | 'warning' | 'muted';

const STATUS_DOT: Record<DetailHeaderStatusTone, string> = {
  success: 'bg-success',
  warning: 'bg-warning',
  muted: 'bg-muted-foreground',
};

interface DetailHeaderStatusProps extends React.ComponentProps<typeof Badge> {
  /** Color of the status dot. */
  tone?: DetailHeaderStatusTone;
}

const DetailHeaderStatus = ({ tone = 'success', children, ...props }: DetailHeaderStatusProps) => {
  return (
    <Badge variant="outline" data-slot="detail-header-status" data-tone={tone} {...props}>
      <span aria-hidden className={cn('size-1.5 rounded-full', STATUS_DOT[tone])} />
      {children}
    </Badge>
  );
};

type DetailHeaderDescriptionProps = React.ComponentProps<'p'>;

const DetailHeaderDescription = ({ className, ...props }: DetailHeaderDescriptionProps) => {
  return (
    <p
      data-slot="detail-header-description"
      className={cn('max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base', className)}
      {...props}
    />
  );
};

type DetailHeaderMetaProps = React.ComponentProps<'dl'>;

const DetailHeaderMeta = ({ className, ...props }: DetailHeaderMetaProps) => {
  return (
    <dl
      data-slot="detail-header-meta"
      className={cn('flex flex-wrap items-center gap-x-6 gap-y-3 pt-1 text-sm', className)}
      {...props}
    />
  );
};

interface DetailHeaderMetaItemProps extends React.ComponentProps<'div'> {
  /** Uppercase label shown before the value. */
  label: string;
}

const DetailHeaderMetaItem = ({ label, className, children, ...props }: DetailHeaderMetaItemProps) => {
  return (
    <div data-slot="detail-header-meta-item" className={cn('flex items-center gap-2', className)} {...props}>
      <dt className="text-xs text-muted-foreground uppercase">{label}</dt>
      <dd className="flex items-center gap-2 text-foreground">{children}</dd>
    </div>
  );
};

type DetailHeaderActionsProps = React.ComponentProps<'div'>;

const DetailHeaderActions = ({ className, ...props }: DetailHeaderActionsProps) => {
  return (
    <div
      data-slot="detail-header-actions"
      className={cn('flex shrink-0 flex-wrap items-center gap-2', className)}
      {...props}
    />
  );
};

type ShareStatus = 'idle' | 'copied' | 'failed';

const SHARE_LABEL: Record<ShareStatus, string> = {
  idle: 'Share',
  copied: 'Copied',
  failed: 'Copy failed',
};

interface DetailHeaderShareProps extends Omit<React.ComponentProps<typeof Button>, 'onClick' | 'children'> {
  /** Link to copy. Defaults to the current page URL. */
  url?: string;
  /** How long the "Copied" label stays, in milliseconds. */
  resetAfter?: number;
}

const DetailHeaderShare = ({ url, resetAfter = 1500, variant = 'outline', ...props }: DetailHeaderShareProps) => {
  const [status, setStatus] = React.useState<ShareStatus>('idle');

  React.useEffect(() => {
    if (status === 'idle') return;

    const timer = window.setTimeout(() => setStatus('idle'), resetAfter);

    return () => window.clearTimeout(timer);
  }, [status, resetAfter]);

  const handleCopy = async () => {
    const shareUrl = url ?? window.location.href;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setStatus('copied');
    } catch {
      // Clipboard access is blocked in some embeds and insecure origins.
      setStatus('failed');
    }
  };

  return (
    <Button
      type="button"
      variant={variant}
      data-slot="detail-header-share"
      data-state={status}
      onClick={handleCopy}
      {...props}
    >
      {status === 'copied' ? (
        <Check
          key="copied"
          aria-hidden
          className="animate-in duration-150 ease-out zoom-in-50 fade-in motion-reduce:animate-none"
        />
      ) : (
        <Link2 key="share" aria-hidden />
      )}
      <span aria-live="polite">{SHARE_LABEL[status]}</span>
    </Button>
  );
};

interface DetailHeaderNoticeProps extends React.ComponentProps<'div'> {
  /** Button shown at the end of the notice, e.g. Restore or Undo. */
  action?: React.ReactNode;
}

const DetailHeaderNotice = ({ action, className, children, ...props }: DetailHeaderNoticeProps) => {
  return (
    <div
      role="status"
      data-slot="detail-header-notice"
      className={cn(
        'flex flex-col gap-3 rounded-lg border border-border bg-muted/50 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
      {...props}
    >
      <p className="text-foreground">{children}</p>
      {action}
    </div>
  );
};

const EASE = 'ease-[cubic-bezier(0.22,1,0.36,1)]';
const ENTER = `animate-in fade-in slide-in-from-bottom-4 duration-500 ${EASE} fill-mode-both motion-reduce:animate-none`;
const SWAP = `animate-in fade-in slide-in-from-bottom-2 duration-300 ${EASE} fill-mode-both motion-reduce:animate-none`;

const stagger = (index: number, step = 60): React.CSSProperties => ({ animationDelay: `${index * step}ms` });

interface Person {
  name: string;
  initials: string;
  avatar?: string;
}

type MilestoneState = 'done' | 'active' | 'planned';

interface Milestone {
  title: string;
  due: string;
  state: MilestoneState;
  detail: string;
}

interface ProjectDetails {
  name: string;
  description: string;
}

const INITIAL_PROJECT: ProjectDetails = {
  name: 'Checkout redesign',
  description: 'Move checkout to a single page with saved cards, Apple Pay, and address lookup.',
};

// The path above the project, outermost first. The last entry is the parent the back link points to.
const ANCESTORS = ['Projects', 'Web platform'] as const;
const parentName = ANCESTORS[ANCESTORS.length - 1];

const OWNER: Person = { name: 'Mohammad Shehadeh', initials: 'MS' };

// Placeholder photos served from hirael.com. Swap them for your own assets.
const CONTRIBUTORS: readonly Person[] = [
  { name: 'John Doe', initials: 'JD', avatar: '/media/blocks/team-01/avatar-1.jpg' },
  { name: 'Mary Major', initials: 'MM', avatar: '/media/blocks/team-01/avatar-2.jpg' },
  { name: 'Richard Roe', initials: 'RR', avatar: '/media/blocks/team-01/avatar-3.jpg' },
  { name: 'Erika Mustermann', initials: 'EM', avatar: '/media/blocks/team-01/avatar-4.jpg' },
  { name: 'Joe Bloggs', initials: 'JB' },
  { name: 'Kari Nordmann', initials: 'KN' },
  { name: 'Juan Pérez', initials: 'JP' },
];

const VISIBLE_CONTRIBUTORS = 4;
const hiddenContributors = CONTRIBUTORS.slice(VISIBLE_CONTRIBUTORS);

const MILESTONES: readonly Milestone[] = [
  { title: 'Flows and designs signed off', due: '2026-08-29', state: 'done', detail: '14 screens, 3 reviews' },
  { title: 'Single page payment sheet', due: '2026-09-26', state: 'active', detail: '9 of 12 tasks done' },
  { title: 'Saved cards and Apple Pay', due: '2026-10-10', state: 'active', detail: '3 of 10 tasks done' },
  { title: 'Roll out to 10 percent of traffic', due: '2026-10-24', state: 'planned', detail: 'Not started' },
];

const doneMilestoneCount = MILESTONES.filter((milestone) => milestone.state === 'done').length;

const MILESTONE_LABEL: Record<MilestoneState, string> = {
  done: 'Done',
  active: 'In progress',
  planned: 'Planned',
};

const CREATED = '2026-08-12';

const shortDate = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

const formatDate = (date: string) => shortDate.format(new Date(date));

interface DeletedProjectProps {
  name: string;
  onUndo: () => void;
}

const DeletedProject = ({ name, onUndo }: DeletedProjectProps) => {
  return (
    <div className={cn(SWAP, 'rounded-lg border border-dashed border-border')}>
      <Empty data-slot="page-header-01-deleted">
        <EmptyHeader>
          <EmptyTitle>{name} was deleted</EmptyTitle>
          <EmptyDescription>
            The project and its {MILESTONES.length} milestones are in the trash for 30 days.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button type="button" variant="outline" size="sm" onClick={onUndo}>
            Undo
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  );
};

interface ProjectBreadcrumbProps {
  projectName: string;
}

const ProjectBreadcrumb = ({ projectName }: ProjectBreadcrumbProps) => {
  return (
    <div className={cn(ENTER, 'flex flex-col')}>
      <DetailHeaderBack href="#" className="sm:hidden">
        {parentName}
      </DetailHeaderBack>
      <Breadcrumb className="hidden sm:block">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#">Hirael</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem className="md:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center" aria-label="Show full path">
                <BreadcrumbEllipsis className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {ANCESTORS.map((ancestor) => (
                  <DropdownMenuItem key={ancestor} asChild>
                    <a href="#">{ancestor}</a>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </BreadcrumbItem>
          {ANCESTORS.map((ancestor, index) => (
            <React.Fragment key={ancestor}>
              {index > 0 ? <BreadcrumbSeparator className="hidden md:block" /> : null}
              <BreadcrumbItem className="hidden md:inline-flex">
                <BreadcrumbLink href="#">{ancestor}</BreadcrumbLink>
              </BreadcrumbItem>
            </React.Fragment>
          ))}
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{projectName}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
};

interface ProjectDetailsFormProps {
  project: ProjectDetails;
  onSave: (details: ProjectDetails) => void;
  onCancel: () => void;
}

const ProjectDetailsForm = ({ project, onSave, onCancel }: ProjectDetailsFormProps) => {
  const [draft, setDraft] = React.useState(project);
  const formId = React.useId();
  const isNameMissing = draft.name.trim() === '';

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isNameMissing) return;

    onSave({ name: draft.name.trim(), description: draft.description.trim() });
  };

  return (
    <form onSubmit={handleSubmit} className={cn(SWAP, 'flex flex-col gap-5')} aria-label="Edit project details">
      <FieldGroup className="max-w-2xl gap-4">
        <Field data-invalid={isNameMissing || undefined}>
          <FieldLabel htmlFor={`${formId}-name`}>Project name</FieldLabel>
          <Input
            id={`${formId}-name`}
            name="name"
            aria-invalid={isNameMissing || undefined}
            value={draft.name}
            onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            autoFocus
          />
          {isNameMissing ? <FieldError>Give the project a name.</FieldError> : null}
        </Field>
        <Field>
          <FieldLabel htmlFor={`${formId}-description`}>Description</FieldLabel>
          <Input
            id={`${formId}-description`}
            name="description"
            value={draft.description}
            onChange={(event) => setDraft({ ...draft, description: event.target.value })}
          />
        </Field>
      </FieldGroup>
      <div className="flex items-center gap-2">
        <Button type="submit" disabled={isNameMissing}>
          Save
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
};

const ContributorAvatars = () => {
  return (
    <AvatarGroup aria-label={`${CONTRIBUTORS.length} contributors`}>
      {CONTRIBUTORS.slice(0, VISIBLE_CONTRIBUTORS).map((person) => (
        <Avatar key={person.name} size="sm" title={person.name}>
          {person.avatar ? <AvatarImage src={person.avatar} alt={person.name} /> : null}
          <AvatarFallback>{person.initials}</AvatarFallback>
        </Avatar>
      ))}
      {hiddenContributors.length > 0 ? (
        <AvatarGroupCount title={hiddenContributors.map((person) => person.name).join(', ')}>
          <span className="text-xs tabular-nums">+{hiddenContributors.length}</span>
        </AvatarGroupCount>
      ) : null}
    </AvatarGroup>
  );
};

interface ProjectSummaryProps {
  project: ProjectDetails;
  isArchived: boolean;
}

const ProjectSummary = ({ project, isArchived }: ProjectSummaryProps) => {
  return (
    <DetailHeaderContent>
      <div style={stagger(1, 80)} className={cn(ENTER, 'flex flex-wrap items-center gap-x-3 gap-y-2')}>
        <DetailHeaderTitle>{project.name}</DetailHeaderTitle>
        <DetailHeaderStatus key={isArchived ? 'archived' : 'active'} tone={isArchived ? 'muted' : 'success'}>
          {isArchived ? 'Archived' : 'Active'}
        </DetailHeaderStatus>
      </div>
      <DetailHeaderDescription style={stagger(2, 80)} className={ENTER}>
        {project.description}
      </DetailHeaderDescription>
      <DetailHeaderMeta style={stagger(3, 80)} className={ENTER}>
        <DetailHeaderMetaItem label="Owner">
          <Avatar size="sm">
            <AvatarFallback>{OWNER.initials}</AvatarFallback>
          </Avatar>
          {OWNER.name}
        </DetailHeaderMetaItem>
        <DetailHeaderMetaItem label="Created">
          <time dateTime={CREATED} className="tabular-nums">
            {formatDate(CREATED)}
          </time>
        </DetailHeaderMetaItem>
        <DetailHeaderMetaItem label="Contributors">
          <ContributorAvatars />
        </DetailHeaderMetaItem>
      </DetailHeaderMeta>
    </DetailHeaderContent>
  );
};

interface ProjectActionsProps {
  isArchived: boolean;
  onEdit: () => void;
  onDuplicate: () => void;
  onArchiveToggle: () => void;
  onDelete: () => void;
}

const ProjectActions = ({ isArchived, onEdit, onDuplicate, onArchiveToggle, onDelete }: ProjectActionsProps) => {
  return (
    <DetailHeaderActions style={stagger(2, 80)} className={ENTER}>
      <DetailHeaderShare />
      <Button type="button" disabled={isArchived} onClick={onEdit} data-slot="detail-header-edit">
        <Pencil aria-hidden />
        Edit
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="icon" aria-label="More actions">
            <MoreHorizontal aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onSelect={onDuplicate}>
            <Copy aria-hidden />
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={onArchiveToggle}>
            {isArchived ? <ArchiveRestore aria-hidden /> : <Archive aria-hidden />}
            {isArchived ? 'Restore' : 'Archive'}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={onDelete}>
            <Trash2 aria-hidden />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </DetailHeaderActions>
  );
};

interface MilestoneListProps {
  isArchived: boolean;
}

const MilestoneList = ({ isArchived }: MilestoneListProps) => {
  return (
    <div
      data-slot="page-header-01-body"
      style={stagger(4, 80)}
      className={cn(ENTER, 'flex flex-col transition-opacity duration-200', isArchived && 'opacity-60')}
    >
      <div className="flex items-baseline justify-between gap-4 border-b border-border pb-3">
        <h2 className="text-sm font-medium">Milestones</h2>
        <span className="text-xs text-muted-foreground tabular-nums">
          {doneMilestoneCount} of {MILESTONES.length} done
        </span>
      </div>
      <ol className="flex flex-col divide-y divide-border">
        {MILESTONES.map((milestone) => (
          <li
            key={milestone.title}
            data-slot="page-header-01-milestone"
            data-state={milestone.state}
            className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
          >
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-sm font-medium">{milestone.title}</span>
              <span className="text-xs text-muted-foreground tabular-nums">{milestone.detail}</span>
            </div>
            <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground sm:gap-4">
              <span className={cn(milestone.state === 'active' && 'text-foreground')}>
                {MILESTONE_LABEL[milestone.state]}
              </span>
              <time dateTime={milestone.due} className="tabular-nums sm:w-24 sm:text-end">
                {formatDate(milestone.due)}
              </time>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
};

interface ArchivedNoticeProps {
  onRestore: () => void;
}

const ArchivedNotice = ({ onRestore }: ArchivedNoticeProps) => {
  return (
    <DetailHeaderNotice
      className={SWAP}
      action={
        <Button type="button" variant="outline" size="sm" onClick={onRestore}>
          <ArchiveRestore aria-hidden />
          Restore
        </Button>
      }
    >
      This project is archived. It is read-only and hidden from search.
    </DetailHeaderNotice>
  );
};

interface DuplicateNoticeProps {
  name: string;
  onDismiss: () => void;
}

const DuplicateNotice = ({ name, onDismiss }: DuplicateNoticeProps) => {
  return (
    <DetailHeaderNotice
      className={SWAP}
      action={
        <Button type="button" variant="ghost" size="sm" onClick={onDismiss}>
          Dismiss
        </Button>
      }
    >
      Created {name} with the same milestones and contributors.
    </DetailHeaderNotice>
  );
};

const NOTICE_MS = 4000;

const useDuplicateNotice = () => {
  const [duplicateName, setDuplicateName] = React.useState<string | null>(null);
  const [copyCount, setCopyCount] = React.useState(0);

  React.useEffect(() => {
    if (!duplicateName) return;

    const timer = window.setTimeout(() => setDuplicateName(null), NOTICE_MS);

    return () => window.clearTimeout(timer);
  }, [duplicateName]);

  const showDuplicate = (projectName: string) => {
    const next = copyCount + 1;
    setCopyCount(next);
    setDuplicateName(next === 1 ? `${projectName} (copy)` : `${projectName} (copy ${next})`);
  };

  return { duplicateName, showDuplicate, dismissDuplicate: () => setDuplicateName(null) };
};

const PageHeader01 = () => {
  const [project, setProject] = React.useState(INITIAL_PROJECT);
  const [isArchived, setIsArchived] = React.useState(false);
  const [isDeleted, setIsDeleted] = React.useState(false);
  const [isEditing, setIsEditing] = React.useState(false);
  const { duplicateName, showDuplicate, dismissDuplicate } = useDuplicateNotice();

  if (isDeleted) {
    return (
      <section data-slot="page-header-01" className="bg-background py-16 sm:py-20">
        <div className="mx-auto w-full max-w-5xl px-6 md:px-10">
          <DeletedProject name={project.name} onUndo={() => setIsDeleted(false)} />
        </div>
      </section>
    );
  }

  const handleSave = (details: ProjectDetails) => {
    setProject(details);
    setIsEditing(false);
  };

  return (
    <section data-slot="page-header-01" className="bg-background py-16 sm:py-20">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 md:px-10">
        <DetailHeader>
          <ProjectBreadcrumb projectName={project.name} />

          {isEditing ? (
            <ProjectDetailsForm project={project} onSave={handleSave} onCancel={() => setIsEditing(false)} />
          ) : (
            <DetailHeaderRow>
              <ProjectSummary project={project} isArchived={isArchived} />
              <ProjectActions
                isArchived={isArchived}
                onEdit={() => setIsEditing(true)}
                onDuplicate={() => showDuplicate(project.name)}
                onArchiveToggle={() => setIsArchived(!isArchived)}
                onDelete={() => setIsDeleted(true)}
              />
            </DetailHeaderRow>
          )}

          {isArchived ? <ArchivedNotice onRestore={() => setIsArchived(false)} /> : null}
          {duplicateName ? (
            <DuplicateNotice key={duplicateName} name={duplicateName} onDismiss={dismissDuplicate} />
          ) : null}
        </DetailHeader>

        <MilestoneList isArchived={isArchived} />
      </div>
    </section>
  );
};

export {
  DetailHeader,
  DetailHeaderBack,
  DetailHeaderRow,
  DetailHeaderContent,
  DetailHeaderTitle,
  DetailHeaderStatus,
  DetailHeaderDescription,
  DetailHeaderMeta,
  DetailHeaderMetaItem,
  DetailHeaderActions,
  DetailHeaderShare,
  DetailHeaderNotice,
};

export default PageHeader01;
