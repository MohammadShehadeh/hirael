'use client';

import * as React from 'react';
import { Check, UserMinus } from 'lucide-react';

import { cn } from '@/lib/utils';
import { useConfirm } from '@/registry/hirael/bases/radix/components/confirm';
import { Badge } from '@/registry/hirael/bases/radix/ui/badge';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/registry/hirael/bases/radix/ui/field';
import { Input } from '@/registry/hirael/bases/radix/ui/input';
import { Label } from '@/registry/hirael/bases/radix/ui/label';
import { NativeSelect, NativeSelectOption } from '@/registry/hirael/bases/radix/ui/native-select';
import { Progress } from '@/registry/hirael/bases/radix/ui/progress';
import { Switch } from '@/registry/hirael/bases/radix/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/registry/hirael/bases/radix/ui/tabs';

import { initialsOf, INVITABLE_ROLES, isInvitableRole, MEMBERS, type Member, type MemberRole } from './data';

const SEATS = 6;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROW = 'flex items-center gap-3 px-4 py-3';

interface PanelProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

const Panel = ({ title, description, children }: PanelProps) => (
  <section className="grid gap-6 border-b border-border py-8 first:pt-2 last:border-b-0 md:grid-cols-[16rem_1fr]">
    <div className="flex flex-col gap-1">
      <h2 className="font-medium">{title}</h2>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
    <div className="flex max-w-xl flex-col gap-4">{children}</div>
  </section>
);

const WorkspaceForm = () => {
  const [name, setName] = React.useState('Hirael');
  const [savedName, setSavedName] = React.useState('Hirael');
  const trimmed = name.trim();
  const isSaved = trimmed === savedName;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (trimmed) setSavedName(trimmed);
  };

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <Field>
        <FieldLabel htmlFor="saas-app-name">Workspace name</FieldLabel>
        <Input id="saas-app-name" value={name} maxLength={40} onChange={(event) => setName(event.target.value)} />
        <FieldDescription>Shown on invoices and emails. Up to 40 characters.</FieldDescription>
      </Field>
      <div className="flex items-center gap-3">
        <Button type="submit" size="sm" disabled={!trimmed || isSaved}>
          Save
        </Button>
        {isSaved && (
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <Check aria-hidden className="size-4" />
            Saved
          </span>
        )}
      </div>
    </form>
  );
};

const inviteErrorFor = (email: string, members: readonly Member[]) => {
  if (!EMAIL_PATTERN.test(email)) return 'Enter a valid email address.';
  if (members.some((member) => member.email === email)) return 'This person is already on the team.';
  if (members.length >= SEATS) return 'All seats are taken. Remove someone or add seats.';

  return null;
};

interface InviteFormProps {
  members: readonly Member[];
  onInvite: (member: Member) => void;
}

const InviteForm = ({ members, onInvite }: InviteFormProps) => {
  const [email, setEmail] = React.useState('');
  const [role, setRole] = React.useState<MemberRole>('Member');
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const normalized = email.trim().toLowerCase();
    const nextError = inviteErrorFor(normalized, members);
    if (nextError) return setError(nextError);

    onInvite({ name: normalized.split('@')[0], email: normalized, role, isPending: true });
    setEmail('');
    setError(null);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <Input
          type="email"
          aria-label="Email to invite"
          aria-invalid={error ? true : undefined}
          placeholder="name@company.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError(null);
          }}
          className="min-w-48 flex-1"
        />
        <NativeSelect
          aria-label="Role"
          value={role}
          onChange={(event) => isInvitableRole(event.target.value) && setRole(event.target.value)}
        >
          {INVITABLE_ROLES.map((option) => (
            <NativeSelectOption key={option} value={option}>
              {option}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <Button type="submit">Invite</Button>
      </div>
      {error && <FieldError>{error}</FieldError>}
    </form>
  );
};

interface MemberRowProps {
  member: Member;
  onRemove: (member: Member) => void;
}

const MemberRow = ({ member, onRemove }: MemberRowProps) => {
  const displayName = member.isPending ? member.email : member.name;

  return (
    <li className={ROW}>
      <span
        aria-hidden
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
          member.isPending ? 'border border-dashed border-border text-muted-foreground' : 'bg-muted',
        )}
      >
        {initialsOf(member.name)}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium">{displayName}</span>
        <span className="truncate text-xs text-muted-foreground">
          {member.isPending ? 'Invite sent' : member.email}
        </span>
      </span>
      <Badge variant={member.role === 'Owner' ? 'secondary' : 'outline'}>{member.role}</Badge>
      {member.role !== 'Owner' && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Remove ${displayName}`}
          onClick={() => onRemove(member)}
        >
          <UserMinus />
        </Button>
      )}
    </li>
  );
};

const TeamSettings = () => {
  const confirm = useConfirm();
  const [members, setMembers] = React.useState<readonly Member[]>(MEMBERS);

  const handleRemove = async (member: Member) => {
    const isConfirmed = await confirm({
      tone: 'destructive',
      title: `Remove ${member.isPending ? member.email : member.name}?`,
      description: 'They lose access to this workspace right away. You can invite them again later.',
      confirmText: 'Remove',
    });
    if (isConfirmed) setMembers((current) => current.filter((item) => item.email !== member.email));
  };

  return (
    <Panel title="Team" description="Invite people by email. They get access once they accept.">
      <div className="flex flex-col gap-1.5">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Seats used</span>
          <span className="tabular-nums">
            {members.length} of {SEATS}
          </span>
        </div>
        <Progress value={(members.length / SEATS) * 100} aria-label="Seats used" />
      </div>
      <InviteForm members={members} onInvite={(member) => setMembers((current) => [...current, member])} />
      <ul className="flex flex-col divide-y divide-border rounded-xl border border-border">
        {members.map((member) => (
          <MemberRow key={member.email} member={member} onRemove={(next) => void handleRemove(next)} />
        ))}
      </ul>
    </Panel>
  );
};

interface NotificationSetting {
  id: string;
  label: string;
  description: string;
  isOnByDefault: boolean;
}

const NOTIFICATION_SETTINGS: readonly NotificationSetting[] = [
  {
    id: 'payments',
    label: 'Failed payments',
    description: 'When a customer’s card is declined.',
    isOnByDefault: true,
  },
  {
    id: 'signups',
    label: 'New customers',
    description: 'When someone starts a trial or subscribes.',
    isOnByDefault: true,
  },
  { id: 'churn', label: 'Cancellations', description: 'When a customer cancels their plan.', isOnByDefault: true },
  {
    id: 'digest',
    label: 'Weekly digest',
    description: 'Revenue and churn every Monday morning.',
    isOnByDefault: false,
  },
];

const NotificationSettings = () => (
  <Panel title="Email notifications" description="Choose what lands in your inbox. Alerts in the app are always on.">
    <ul className="flex flex-col divide-y divide-border rounded-xl border border-border">
      {NOTIFICATION_SETTINGS.map((setting) => (
        <li key={setting.id} className={ROW}>
          <span className="flex min-w-0 flex-1 flex-col">
            <Label htmlFor={`saas-app-notify-${setting.id}`}>{setting.label}</Label>
            <span className="text-sm text-muted-foreground">{setting.description}</span>
          </span>
          <Switch id={`saas-app-notify-${setting.id}`} defaultChecked={setting.isOnByDefault} />
        </li>
      ))}
    </ul>
  </Panel>
);

export const Settings = () => (
  <Tabs defaultValue="general">
    <TabsList>
      <TabsTrigger value="general">General</TabsTrigger>
      <TabsTrigger value="team">Team</TabsTrigger>
      <TabsTrigger value="notifications">Notifications</TabsTrigger>
    </TabsList>
    <TabsContent value="general">
      <Panel title="Workspace" description="The name your team and customers see.">
        <WorkspaceForm />
      </Panel>
      <Panel title="Region" description="Where your data is stored. Contact support to move it.">
        <p className="text-sm">Frankfurt (eu-central-1)</p>
      </Panel>
    </TabsContent>
    <TabsContent value="team">
      <TeamSettings />
    </TabsContent>
    <TabsContent value="notifications">
      <NotificationSettings />
    </TabsContent>
  </Tabs>
);
