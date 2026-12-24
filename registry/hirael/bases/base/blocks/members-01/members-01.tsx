'use client';

import * as React from 'react';
import { Check, MailPlus, MoreHorizontal, Search, UserPlus, Users } from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/registry/hirael/bases/base/ui/alert-dialog';
import { Avatar, AvatarFallback } from '@/registry/hirael/bases/base/ui/avatar';
import { Badge } from '@/registry/hirael/bases/base/ui/badge';
import { Button } from '@/registry/hirael/bases/base/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/registry/hirael/bases/base/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/registry/hirael/bases/base/ui/dropdown-menu';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/registry/hirael/bases/base/ui/empty';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/hirael/bases/base/ui/input-group';
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/registry/hirael/bases/base/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/registry/hirael/bases/base/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/registry/hirael/bases/base/ui/table';
import {
  TagInput,
  TagInputContainer,
  TagInputError,
  TagInputField,
  TagInputTags,
} from '@/registry/hirael/bases/base/components/tag-input';

const MEMBER_ROLE_VALUES = ['Owner', 'Admin', 'Member', 'Viewer'] as const;

type MemberRole = (typeof MEMBER_ROLE_VALUES)[number];

const isMemberRole = (value: unknown): value is MemberRole => MEMBER_ROLE_VALUES.some((option) => option === value);

type MemberStatus = 'Active' | 'Pending' | 'Suspended';

interface Member {
  id: string;
  name: string;
  email: string;
  role: MemberRole;
  status: MemberStatus;
  /** Display string; the block does not format dates. */
  joined: string;
}

interface PendingInvite {
  id: string;
  email: string;
  role: MemberRole;
  invited: string;
}

const assignableRoles: readonly MemberRole[] = MEMBER_ROLE_VALUES.filter((role) => role !== 'Owner');

const ROLE_HINT: Record<MemberRole, string> = {
  Owner: 'Full access, including billing and deleting the workspace.',
  Admin: 'Manage members and settings. No billing.',
  Member: 'Create and edit anything. No member management.',
  Viewer: 'Read-only.',
};

interface StatusTone {
  dot: string;
  text: string;
}

const STATUS_TONE: Record<MemberStatus, StatusTone> = {
  Active: { dot: 'bg-success', text: 'text-success' },
  Pending: {
    dot: 'border border-warning bg-transparent',
    text: 'text-muted-foreground',
  },
  Suspended: { dot: 'bg-muted-foreground', text: 'text-muted-foreground' },
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ENTER =
  'animate-in fade-in slide-in-from-bottom-2 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';
const SWAP =
  'animate-in fade-in slide-in-from-bottom-1 duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const stagger = (index: number): React.CSSProperties => ({ animationDelay: `${index * 60}ms` });

const initialsOf = (name: string) => {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
};

type MembersProps = React.ComponentProps<'div'>;

const Members = ({ className, ...props }: MembersProps) => {
  return <div data-slot="members" className={cn('flex w-full flex-col gap-4', className)} {...props} />;
};

interface MembersHeaderProps extends Omit<React.ComponentProps<'div'>, 'title'> {
  title: React.ReactNode;
  count?: number;
  description?: React.ReactNode;
  /** Search input, invite button, and anything else on the end side. */
  children?: React.ReactNode;
}

const MembersHeader = ({ title, count, description, className, children, ...props }: MembersHeaderProps) => {
  return (
    <div
      data-slot="members-header"
      className={cn('flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between', className)}
      {...props}
    >
      <div className="flex flex-col gap-0.5">
        <h2 className="flex items-center gap-2 text-base font-semibold tracking-[-0.01em] text-foreground">
          {title}
          {typeof count === 'number' ? (
            <Badge variant="secondary">
              <span className="tabular-nums">{count}</span>
            </Badge>
          ) : null}
        </h2>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {children ? <div className="flex items-center gap-2">{children}</div> : null}
    </div>
  );
};

interface MembersRoleSelectProps {
  value: MemberRole;
  onValueChange?: (role: MemberRole) => void;
  disabled?: boolean;
  /** Roles a user may pick. Defaults to everything but Owner. */
  roles?: readonly MemberRole[];
  size?: 'sm' | 'default';
  className?: string;
  id?: string;
  'aria-label'?: string;
}

const MembersRoleSelect = ({
  value,
  onValueChange,
  disabled,
  roles = assignableRoles,
  size = 'sm',
  className,
  id,
  'aria-label': ariaLabel,
}: MembersRoleSelectProps) => {
  const options = roles.includes(value) ? roles : [value, ...roles];

  return (
    <Select
      value={value}
      onValueChange={(next) => {
        if (isMemberRole(next)) onValueChange?.(next);
      }}
      disabled={disabled}
    >
      <SelectTrigger
        id={id}
        size={size}
        aria-label={ariaLabel}
        data-slot="members-role-select"
        className={cn('w-32', className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((role) => (
          <SelectItem key={role} value={role}>
            {role}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

interface MembersStatusProps extends React.ComponentProps<'span'> {
  status: MemberStatus;
}

const MembersStatus = ({ status, className, ...props }: MembersStatusProps) => {
  const tone = STATUS_TONE[status];

  return (
    <span
      data-slot="members-status"
      data-status={status.toLowerCase()}
      className={cn('inline-flex items-center gap-1.5 text-xs uppercase', tone.text, className)}
      {...props}
    >
      <span aria-hidden className={cn('size-1.5 rounded-full', tone.dot)} />
      {status}
    </span>
  );
};

interface MembersColumn {
  label: string;
  /** Hides the column on narrow screens. `MembersRow` hides the matching cell. */
  className?: string;
}

const COLUMNS: readonly MembersColumn[] = [
  { label: 'Member' },
  { label: 'Role' },
  { label: 'Status', className: 'hidden sm:table-cell' },
  { label: 'Joined', className: 'hidden md:table-cell' },
];

type MembersTableProps = React.ComponentProps<'div'>;

const MembersTable = ({ className, children, ...props }: MembersTableProps) => {
  return (
    <div
      data-slot="members-table"
      className={cn('overflow-hidden rounded-lg border border-border bg-card text-card-foreground', className)}
      {...props}
    >
      <Table>
        <TableHeader>
          <TableRow>
            {COLUMNS.map((column) => (
              <TableHead key={column.label} className={column.className}>
                <span className="text-xs font-normal text-muted-foreground uppercase">{column.label}</span>
              </TableHead>
            ))}
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>{children}</TableBody>
      </Table>
    </div>
  );
};

interface MemberIdentityProps {
  name: string;
  email: string;
  isYou: boolean;
}

const MemberIdentity = ({ name, email, isYou }: MemberIdentityProps) => {
  return (
    <span className="flex items-center gap-3">
      <Avatar>
        <AvatarFallback>
          <span className="text-xs font-medium text-foreground">{initialsOf(name)}</span>
        </AvatarFallback>
      </Avatar>
      <span className="flex min-w-0 flex-col">
        <span className="flex items-center gap-1.5 truncate font-medium text-foreground">
          {name}
          {isYou ? <span className="text-xs text-muted-foreground uppercase">you</span> : null}
        </span>
        <span className="truncate text-xs text-muted-foreground">{email}</span>
      </span>
    </span>
  );
};

interface MemberActionsMenuProps {
  member: Pick<Member, 'name' | 'role' | 'status'>;
  isRoleLocked: boolean;
  onRoleChange?: (role: MemberRole) => void;
  onResend?: () => void;
  onRemove: () => void;
}

const MemberActionsMenu = ({ member, isRoleLocked, onRoleChange, onResend, onRemove }: MemberActionsMenuProps) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon" className="size-7" aria-label={`Actions for ${member.name}`} />}
      >
        <MoreHorizontal className="size-3.5" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuSub>
          <DropdownMenuSubTrigger disabled={isRoleLocked}>Change role</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup
              value={member.role}
              onValueChange={(next) => {
                if (isMemberRole(next)) onRoleChange?.(next);
              }}
            >
              {assignableRoles.map((role) => (
                <DropdownMenuRadioItem key={role} value={role}>
                  {role}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem disabled={member.status !== 'Pending'} onClick={onResend}>
          Resend invite
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" disabled={isRoleLocked} onClick={onRemove}>
          Remove from team
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

interface RemoveMemberDialogProps {
  memberName: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

const RemoveMemberDialog = ({ memberName, isOpen, onOpenChange, onConfirm }: RemoveMemberDialogProps) => {
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent data-slot="members-remove-dialog">
        <AlertDialogHeader>
          <AlertDialogTitle>Remove {memberName}?</AlertDialogTitle>
          <AlertDialogDescription>
            They lose access to the workspace right away. You can invite them again later.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep member</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>
            Remove
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

interface MembersRowProps {
  member: Member;
  /** Marks the row as the signed-in user; they cannot remove themselves. */
  isYou?: boolean;
  onRoleChange?: (role: MemberRole) => void;
  onResend?: () => void;
  onRemove?: () => void;
  className?: string;
}

const MembersRow = ({ member, isYou = false, onRoleChange, onResend, onRemove, className }: MembersRowProps) => {
  const isOwner = member.role === 'Owner';
  const isRoleLocked = isOwner || isYou;
  const [isConfirmOpen, setIsConfirmOpen] = React.useState(false);

  const handleRemove = () => {
    setIsConfirmOpen(false);
    onRemove?.();
  };

  return (
    <TableRow data-slot="members-row" data-status={member.status.toLowerCase()} className={className}>
      <TableCell>
        <MemberIdentity name={member.name} email={member.email} isYou={isYou} />
      </TableCell>
      <TableCell>
        {isRoleLocked ? (
          <Badge variant={isOwner ? 'secondary' : 'outline'} className="h-8">
            {member.role}
          </Badge>
        ) : (
          <MembersRoleSelect value={member.role} onValueChange={onRoleChange} aria-label={`Role for ${member.name}`} />
        )}
      </TableCell>
      <TableCell className="hidden sm:table-cell">
        <MembersStatus status={member.status} />
      </TableCell>
      <TableCell className="hidden md:table-cell">
        <span className="text-xs text-muted-foreground tabular-nums">{member.joined}</span>
      </TableCell>
      <TableCell className="text-end">
        <MemberActionsMenu
          member={member}
          isRoleLocked={isRoleLocked}
          onRoleChange={onRoleChange}
          onResend={onResend}
          onRemove={() => setIsConfirmOpen(true)}
        />
        <RemoveMemberDialog
          memberName={member.name}
          isOpen={isConfirmOpen}
          onOpenChange={setIsConfirmOpen}
          onConfirm={handleRemove}
        />
      </TableCell>
    </TableRow>
  );
};

const validateInviteEmail = (candidate: string, takenEmails: ReadonlySet<string>): true | string => {
  if (!EMAIL_RE.test(candidate)) return 'That is not an email address.';
  if (takenEmails.has(candidate.toLowerCase())) return `${candidate} is already on the team.`;

  return true;
};

interface InviteEmailsFieldProps {
  emails: string[];
  takenEmails: ReadonlySet<string>;
  onEmailsChange: (emails: string[]) => void;
  onDraftChange: (hasDraft: boolean) => void;
}

const InviteEmailsField = ({ emails, takenEmails, onEmailsChange, onDraftChange }: InviteEmailsFieldProps) => {
  const id = React.useId();

  return (
    <Field className="gap-2">
      <FieldLabel htmlFor={id}>Email addresses</FieldLabel>
      <TagInput
        value={emails}
        onValueChange={(next) => {
          onEmailsChange(next);
          onDraftChange(false);
        }}
        validate={(candidate) => validateInviteEmail(candidate, takenEmails)}
        commitKeys={['Enter', ',', ' ']}
        splitOn={/[,\s]+/}
      >
        <TagInputContainer>
          <TagInputTags />
          <TagInputField
            id={id}
            autoComplete="off"
            onInput={(event) => onDraftChange(event.currentTarget.value.trim() !== '')}
            placeholder="name@hirael.com, another@hirael.com"
          />
        </TagInputContainer>
        <TagInputError />
      </TagInput>
      <FieldDescription>
        Press Enter, comma, or space after each address. Paste a list to add several at once.
      </FieldDescription>
    </Field>
  );
};

interface InviteFormProps {
  emails: string[];
  hasDraft: boolean;
  role: MemberRole;
  existingEmails: readonly string[];
  onEmailsChange: (emails: string[]) => void;
  onDraftChange: (hasDraft: boolean) => void;
  onRoleChange: (role: MemberRole) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}

const InviteForm = ({
  emails,
  hasDraft,
  role,
  existingEmails,
  onEmailsChange,
  onDraftChange,
  onRoleChange,
  onSubmit,
  onCancel,
}: InviteFormProps) => {
  const roleId = React.useId();
  const takenEmails = new Set(existingEmails.map((email) => email.toLowerCase()));

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>Invite people</DialogTitle>
        <DialogDescription>They get an email with a link that works for 7 days.</DialogDescription>
      </DialogHeader>

      <FieldGroup className="gap-5">
        <InviteEmailsField
          emails={emails}
          takenEmails={takenEmails}
          onEmailsChange={onEmailsChange}
          onDraftChange={onDraftChange}
        />

        <Field className="gap-2">
          <FieldLabel htmlFor={roleId}>Role</FieldLabel>
          <MembersRoleSelect id={roleId} value={role} onValueChange={onRoleChange} size="default" className="w-full" />
          <FieldDescription>{ROLE_HINT[role]}</FieldDescription>
        </Field>
      </FieldGroup>

      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={emails.length === 0 && !hasDraft}>
          <MailPlus className="size-3.5" aria-hidden />
          {emails.length > 1 ? `Send ${emails.length} invites` : 'Send invite'}
        </Button>
      </DialogFooter>
    </form>
  );
};

const useInviteFormState = (defaultRole: MemberRole) => {
  const [emails, setEmails] = React.useState<string[]>([]);
  // A typed address only becomes a tag on Enter, comma, space or blur, so the send button
  // stays usable while one is pending: its click blurs the field and commits it first.
  const [hasDraft, setHasDraft] = React.useState(false);
  const [role, setRole] = React.useState<MemberRole>(defaultRole);

  const reset = () => {
    setEmails([]);
    setHasDraft(false);
    setRole(defaultRole);
  };

  return { emails, hasDraft, role, setEmails, setHasDraft, setRole, reset };
};

interface MembersInviteDialogProps {
  /** Receives the validated emails and the chosen role. */
  onInvite?: (emails: string[], role: MemberRole) => void;
  /** Already-taken addresses, rejected with a hint instead of a duplicate row. */
  existingEmails?: readonly string[];
  defaultRole?: MemberRole;
  /** Replaces the default "Invite" button; rendered as the dialog trigger. */
  trigger?: React.ReactElement;
}

const MembersInviteDialog = ({
  onInvite,
  existingEmails = [],
  defaultRole = 'Member',
  trigger,
}: MembersInviteDialogProps) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const { emails, hasDraft, role, setEmails, setHasDraft, setRole, reset } = useInviteFormState(defaultRole);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (emails.length === 0) return;

    onInvite?.(emails, role);
    setIsOpen(false);
    reset();
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(next) => {
        setIsOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger
        render={
          trigger ?? (
            <Button type="button" size="sm">
              <UserPlus className="size-3.5" aria-hidden />
              Invite
            </Button>
          )
        }
      />
      <DialogContent data-slot="members-invite-dialog" className="sm:max-w-md">
        <InviteForm
          emails={emails}
          hasDraft={hasDraft}
          role={role}
          existingEmails={existingEmails}
          onEmailsChange={setEmails}
          onDraftChange={setHasDraft}
          onRoleChange={setRole}
          onSubmit={handleSubmit}
          onCancel={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
};

interface MembersPendingProps extends React.ComponentProps<'section'> {
  count?: number;
}

const MembersPending = ({ count, className, children, ...props }: MembersPendingProps) => {
  return (
    <section
      data-slot="members-pending"
      className={cn('overflow-hidden rounded-lg border border-border bg-card text-card-foreground', className)}
      {...props}
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
        <span className="text-xs text-muted-foreground uppercase">
          Pending invites
          {typeof count === 'number' ? <span className="ms-2 text-foreground">({count})</span> : null}
        </span>
      </div>
      <ul className="divide-y divide-border">{children}</ul>
    </section>
  );
};

interface RevokeInviteDialogProps {
  email: string;
  onRevoke?: () => void;
}

const RevokeInviteDialog = ({ email, onRevoke }: RevokeInviteDialogProps) => {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button type="button" variant="ghost" size="sm" />}>Revoke</AlertDialogTrigger>
      <AlertDialogContent data-slot="members-revoke-dialog">
        <AlertDialogHeader>
          <AlertDialogTitle>Revoke the invite for {email}?</AlertDialogTitle>
          <AlertDialogDescription>The link in their email stops working.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep invite</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onRevoke}>
            Revoke
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

interface MembersPendingItemProps extends Omit<React.ComponentProps<'li'>, 'children'> {
  invite: PendingInvite;
  onResend?: () => void;
  onRevoke?: () => void;
  /** Shows a "Sent" confirmation in place of the resend button. */
  resent?: boolean;
}

const MembersPendingItem = ({
  invite,
  onResend,
  onRevoke,
  resent = false,
  className,
  ...props
}: MembersPendingItemProps) => {
  return (
    <li
      data-slot="members-pending-item"
      className={cn('flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3', className)}
      {...props}
    >
      <Avatar>
        <AvatarFallback>
          <MailPlus className="size-3.5" aria-hidden />
        </AvatarFallback>
      </Avatar>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium text-foreground">{invite.email}</span>
        <span className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground uppercase">
          <span>{invite.role}</span>
          <span aria-hidden className="text-border">
            |
          </span>
          <span className="truncate">Invited {invite.invited}</span>
        </span>
      </span>
      <MembersStatus status="Pending" className="hidden sm:inline-flex" />
      <span className="flex items-center gap-1">
        <Button type="button" variant="ghost" size="sm" onClick={onResend} disabled={resent} className="min-w-20">
          {resent ? (
            <span className={cn(SWAP, 'flex items-center gap-1.5 text-success')}>
              <Check className="size-3.5" aria-hidden />
              Sent
            </span>
          ) : (
            'Resend'
          )}
        </Button>
        <RevokeInviteDialog email={invite.email} onRevoke={onRevoke} />
      </span>
    </li>
  );
};

interface MembersEmptyProps extends Omit<React.ComponentProps<typeof Empty>, 'title'> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}

const MembersEmpty = ({
  title = 'No members yet',
  description = 'Invite a teammate to get started.',
  action,
  className,
  ...props
}: MembersEmptyProps) => {
  return (
    <Empty data-slot="members-empty" className={className} {...props}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Users aria-hidden />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {action ? <EmptyContent>{action}</EmptyContent> : null}
    </Empty>
  );
};

const MEMBERS: readonly Member[] = [
  {
    id: 'm1',
    name: 'Mohammad Shehadeh',
    email: 'hello@mohammadshehadeh.com',
    role: 'Owner',
    status: 'Active',
    joined: 'Jan 12, 2025',
  },
  {
    id: 'm2',
    name: 'Jane Doe',
    email: 'jane@hirael.com',
    role: 'Admin',
    status: 'Active',
    joined: 'Feb 3, 2025',
  },
  {
    id: 'm3',
    name: 'Richard Roe',
    email: 'richard@hirael.com',
    role: 'Member',
    status: 'Active',
    joined: 'Mar 19, 2025',
  },
  {
    id: 'm4',
    name: 'Mary Major',
    email: 'mary@hirael.com',
    role: 'Member',
    status: 'Active',
    joined: 'May 7, 2025',
  },
  {
    id: 'm5',
    name: 'Joe Bloggs',
    email: 'joe@hirael.com',
    role: 'Viewer',
    status: 'Active',
    joined: 'Jun 22, 2025',
  },
  {
    id: 'm6',
    name: 'Erika Mustermann',
    email: 'erika@hirael.com',
    role: 'Member',
    status: 'Suspended',
    joined: 'Aug 1, 2025',
  },
];

const PENDING: readonly PendingInvite[] = [
  {
    id: 'p1',
    email: 'kari@hirael.com',
    role: 'Member',
    invited: '2 days ago',
  },
  { id: 'p2', email: 'juan@hirael.com', role: 'Viewer', invited: '6 days ago' },
];

const CURRENT_USER_ID = 'm1';

const searchMembers = (members: readonly Member[], query: string): readonly Member[] => {
  const needle = query.trim().toLowerCase();
  if (!needle) return members;

  return members.filter(
    (member) =>
      member.name.toLowerCase().includes(needle) ||
      member.email.toLowerCase().includes(needle) ||
      member.role.toLowerCase().includes(needle),
  );
};

const toPendingInvites = (emails: readonly string[], role: MemberRole): PendingInvite[] => {
  return emails.map((email, index) => ({
    id: `p-${Date.now()}-${index}`,
    email,
    role,
    invited: 'just now',
  }));
};

interface MemberSearchProps {
  ref: React.Ref<HTMLInputElement>;
  query: string;
  onQueryChange: (query: string) => void;
}

const MemberSearch = ({ ref, query, onQueryChange }: MemberSearchProps) => {
  return (
    <InputGroup className="h-8 w-full sm:w-56">
      <InputGroupAddon align="inline-start">
        <Search className="size-3.5" aria-hidden />
      </InputGroupAddon>
      <InputGroupInput
        ref={ref}
        type="search"
        placeholder="Search members…"
        aria-label="Search members"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== 'Escape' || !query) return;

          event.preventDefault();
          onQueryChange('');
        }}
      />
    </InputGroup>
  );
};

interface NoMatchingMembersProps {
  query: string;
  onClear: () => void;
}

const NoMatchingMembers = ({ query, onClear }: NoMatchingMembersProps) => {
  return (
    <MembersEmpty
      className={SWAP}
      title="No matching members"
      description={
        <>
          Nothing matched <span className="text-foreground">&ldquo;{query}&rdquo;</span>. Try a name, an email, or a
          role.
        </>
      }
      action={
        <Button type="button" variant="outline" size="sm" onClick={onClear}>
          Clear search
        </Button>
      }
    />
  );
};

interface PendingInvitesProps {
  invites: readonly PendingInvite[];
  onRevoke: (id: string) => void;
}

const PendingInvites = ({ invites, onRevoke }: PendingInvitesProps) => {
  const [resentIds, setResentIds] = React.useState<ReadonlySet<string>>(new Set());

  if (invites.length === 0) return null;

  const handleResend = (id: string) => setResentIds((ids) => new Set(ids).add(id));

  return (
    <MembersPending count={invites.length} style={stagger(2)} className={ENTER}>
      {invites.map((invite) => (
        <MembersPendingItem
          key={invite.id}
          invite={invite}
          className={cn(invite.invited === 'just now' && SWAP)}
          resent={resentIds.has(invite.id)}
          onResend={() => handleResend(invite.id)}
          onRevoke={() => onRevoke(invite.id)}
        />
      ))}
    </MembersPending>
  );
};

const Members01 = () => {
  const [members, setMembers] = React.useState<readonly Member[]>(MEMBERS);
  const [pending, setPending] = React.useState<readonly PendingInvite[]>(PENDING);
  const [query, setQuery] = React.useState('');
  const searchRef = React.useRef<HTMLInputElement>(null);

  const visible = searchMembers(members, query);
  const existingEmails = [...members.map((m) => m.email), ...pending.map((p) => p.email)];

  const handleRoleChange = (id: string, role: MemberRole) =>
    setMembers((list) => list.map((m) => (m.id === id ? { ...m, role } : m)));

  const handleRemove = (id: string) => setMembers((list) => list.filter((m) => m.id !== id));

  const handleRevoke = (id: string) => setPending((list) => list.filter((p) => p.id !== id));

  const handleInvite = (emails: string[], role: MemberRole) =>
    setPending((list) => [...toPendingInvites(emails, role), ...list]);

  const handleClearSearch = () => {
    setQuery('');
    searchRef.current?.focus();
  };

  return (
    <section data-slot="members-01-block" className="min-h-svh w-full bg-background">
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <Members>
          <MembersHeader
            title="Members"
            count={members.length}
            description="Everyone with access to the Hirael workspace."
            className={ENTER}
          >
            <MemberSearch ref={searchRef} query={query} onQueryChange={setQuery} />
            <MembersInviteDialog onInvite={handleInvite} existingEmails={existingEmails} />
          </MembersHeader>

          {visible.length === 0 ? (
            <NoMatchingMembers query={query.trim()} onClear={handleClearSearch} />
          ) : (
            <MembersTable style={stagger(1)} className={ENTER}>
              {visible.map((m) => (
                <MembersRow
                  key={m.id}
                  member={m}
                  isYou={m.id === CURRENT_USER_ID}
                  onRoleChange={(role) => handleRoleChange(m.id, role)}
                  onRemove={() => handleRemove(m.id)}
                />
              ))}
            </MembersTable>
          )}

          <PendingInvites invites={pending} onRevoke={handleRevoke} />
        </Members>
      </div>
    </section>
  );
};

export {
  Members,
  MembersHeader,
  MembersInviteDialog,
  MembersTable,
  MembersRow,
  MembersRoleSelect,
  MembersStatus,
  MembersPending,
  MembersPendingItem,
  MembersEmpty,
  type Member,
  type MemberRole,
  type MemberStatus,
  type PendingInvite,
};

export default Members01;
