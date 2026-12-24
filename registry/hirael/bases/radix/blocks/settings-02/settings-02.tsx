'use client';

import * as React from 'react';
import { Check, Laptop, MonitorSmartphone, ShieldCheck, Smartphone, type LucideIcon } from 'lucide-react';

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
} from '@/registry/hirael/bases/radix/ui/alert-dialog';
import { Badge } from '@/registry/hirael/bases/radix/ui/badge';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from '@/registry/hirael/bases/radix/ui/field';
import { Switch } from '@/registry/hirael/bases/radix/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/registry/hirael/bases/radix/ui/tabs';
import {
  PasswordInput,
  PasswordInputField,
  PasswordInputStrength,
} from '@/registry/hirael/bases/radix/components/password-input';
import { Spinner } from '@/registry/hirael/bases/radix/ui/spinner';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-2 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';
const SWAP =
  'animate-in fade-in slide-in-from-bottom-1 duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

type SettingsPanelProps = React.ComponentProps<'section'>;

const SettingsPanel = ({ className, ...props }: SettingsPanelProps) => {
  return (
    <section
      data-slot="settings-panel"
      className={cn(
        'flex flex-col overflow-hidden rounded-lg border border-border bg-card text-card-foreground',
        className,
      )}
      {...props}
    />
  );
};

type SettingsPanelHeaderProps = React.ComponentProps<'div'>;

const SettingsPanelHeader = ({ className, ...props }: SettingsPanelHeaderProps) => {
  return (
    <div
      data-slot="settings-panel-header"
      className={cn('flex items-start justify-between gap-4 border-b border-border px-5 py-4', className)}
      {...props}
    />
  );
};

type SettingsPanelTitleProps = React.ComponentProps<'h2'>;

const SettingsPanelTitle = ({ className, ...props }: SettingsPanelTitleProps) => {
  return (
    <h2
      data-slot="settings-panel-title"
      className={cn('text-base font-semibold tracking-[-0.01em] text-foreground', className)}
      {...props}
    />
  );
};

type SettingsPanelDescriptionProps = React.ComponentProps<'p'>;

const SettingsPanelDescription = ({ className, ...props }: SettingsPanelDescriptionProps) => {
  return (
    <p data-slot="settings-panel-description" className={cn('text-sm text-muted-foreground', className)} {...props} />
  );
};

interface SettingsPanelGroupProps extends React.ComponentProps<'div'> {
  /** Uppercase eyebrow above the group. */
  label?: React.ReactNode;
}

const SettingsPanelGroup = ({ label, className, children, ...props }: SettingsPanelGroupProps) => {
  const labelId = React.useId();

  return (
    <div
      data-slot="settings-panel-group"
      role="group"
      aria-labelledby={label ? labelId : undefined}
      className={cn('flex flex-col', className)}
      {...props}
    >
      {label ? (
        <span
          id={labelId}
          className="border-b border-border bg-muted/30 px-5 py-2 text-xs text-muted-foreground uppercase"
        >
          {label}
        </span>
      ) : null}
      <div className="divide-y divide-border">{children}</div>
    </div>
  );
};

interface SettingsPanelItemProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  label: React.ReactNode;
  description?: React.ReactNode;
  /** Connects the label to the control (a switch, an input, a button). */
  htmlFor?: string;
  /** Sits next to the label, e.g. a "Recommended" badge. */
  badge?: React.ReactNode;
  /** The control or action on the end side. */
  children?: React.ReactNode;
}

const SettingsPanelItem = ({
  label,
  description,
  htmlFor,
  badge,
  className,
  children,
  ...props
}: SettingsPanelItemProps) => {
  return (
    <Field
      orientation="horizontal"
      data-slot="settings-panel-item"
      className={cn('justify-between gap-6 px-5 py-3.5', className)}
      {...props}
    >
      <FieldContent className="min-w-0 gap-0.5">
        <div className="flex flex-wrap items-center gap-2">
          {htmlFor ? <FieldLabel htmlFor={htmlFor}>{label}</FieldLabel> : <FieldTitle>{label}</FieldTitle>}
          {badge}
        </div>
        {description ? <FieldDescription>{description}</FieldDescription> : null}
      </FieldContent>
      {children ? <div className="flex shrink-0 items-center gap-2 self-center">{children}</div> : null}
    </Field>
  );
};

type SettingsPanelSessionsProps = React.ComponentProps<'ul'>;

const SettingsPanelSessions = ({ className, ...props }: SettingsPanelSessionsProps) => {
  return <ul data-slot="settings-panel-sessions" className={cn('divide-y divide-border', className)} {...props} />;
};

interface RevokeSessionDialogProps {
  device: React.ReactNode;
  revokeLabel: string;
  onRevoke?: () => void;
}

const RevokeSessionDialog = ({ device, revokeLabel, onRevoke }: RevokeSessionDialogProps) => {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="ghost" size="sm">
          {revokeLabel}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent data-slot="settings-panel-session-dialog">
        <AlertDialogHeader>
          <AlertDialogTitle>Sign out {device}?</AlertDialogTitle>
          <AlertDialogDescription>
            That device is signed out right away and needs your password to get back in.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep signed in</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onRevoke}>
            {revokeLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

interface SettingsPanelSessionProps extends Omit<React.ComponentProps<'li'>, 'children'> {
  device: React.ReactNode;
  location?: React.ReactNode;
  lastActive?: React.ReactNode;
  /** The session the viewer is using right now; it cannot be revoked. */
  current?: boolean;
  icon?: LucideIcon;
  onRevoke?: () => void;
  revokeLabel?: string;
}

const SettingsPanelSession = ({
  device,
  location,
  lastActive,
  current = false,
  icon: Icon = MonitorSmartphone,
  onRevoke,
  revokeLabel = 'Revoke',
  className,
  ...props
}: SettingsPanelSessionProps) => {
  return (
    <li
      data-slot="settings-panel-session"
      data-current={current || undefined}
      className={cn('flex items-center gap-3 px-5 py-3', className)}
      {...props}
    >
      <Icon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="flex flex-wrap items-center gap-2">
          <span className="truncate text-sm font-medium text-foreground">{device}</span>
          {current ? (
            <Badge variant="outline">
              <span aria-hidden className="size-1.5 rounded-full bg-primary" />
              This device
            </Badge>
          ) : null}
        </span>
        <span className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground uppercase">
          {location ? <span className="truncate">{location}</span> : null}
          {location && lastActive ? (
            <span aria-hidden className="text-border">
              |
            </span>
          ) : null}
          {lastActive ? <span className="truncate">{lastActive}</span> : null}
        </span>
      </div>
      {current ? null : <RevokeSessionDialog device={device} revokeLabel={revokeLabel} onRevoke={onRevoke} />}
    </li>
  );
};

type SettingsPanelFooterProps = React.ComponentProps<'div'>;

const SettingsPanelFooter = ({ className, ...props }: SettingsPanelFooterProps) => {
  return (
    <div
      data-slot="settings-panel-footer"
      className={cn('flex items-center justify-end gap-2 border-t border-border bg-muted/30 px-5 py-3', className)}
      {...props}
    />
  );
};

interface Session {
  id: string;
  device: string;
  location: string;
  lastActive: string;
  current?: boolean;
  icon: LucideIcon;
}

const SESSIONS: readonly Session[] = [
  {
    id: 's1',
    device: 'Chrome on MacBook Pro',
    location: 'Amman, JO',
    lastActive: 'Active now',
    current: true,
    icon: Laptop,
  },
  {
    id: 's2',
    device: 'Safari on iPhone 15',
    location: 'Amman, JO',
    lastActive: '2 hours ago',
    icon: Smartphone,
  },
  {
    id: 's3',
    device: 'Edge on Windows',
    location: 'Berlin, DE',
    lastActive: '6 days ago',
    icon: Laptop,
  },
];

const NOTIFICATION_KEYS = ['digest', 'mentions', 'billing', 'product'] as const;

type NotificationKey = (typeof NOTIFICATION_KEYS)[number];

interface NotificationRow {
  key: NotificationKey;
  label: string;
  description: string;
}

interface NotificationGroup {
  label: string;
  rows: readonly NotificationRow[];
}

const NOTIFICATION_GROUPS: readonly NotificationGroup[] = [
  {
    label: 'Activity',
    rows: [
      {
        key: 'digest',
        label: 'Email digest',
        description: 'A summary of what happened, every weekday morning.',
      },
      {
        key: 'mentions',
        label: 'Mentions',
        description: 'When someone @mentions you in a comment or thread.',
      },
    ],
  },
  {
    label: 'Account',
    rows: [
      {
        key: 'billing',
        label: 'Billing alerts',
        description: 'Failed payments, receipts, and plan changes.',
      },
      {
        key: 'product',
        label: 'Product updates',
        description: 'New features and changelog highlights, about once a month.',
      },
    ],
  },
];

const NOTIFICATION_DEFAULTS: Record<NotificationKey, boolean> = {
  digest: true,
  mentions: true,
  billing: true,
  product: false,
};

const PASSWORD_MIN = 8;

const RECOVERY_CODES = [
  '4F7K-29QD',
  'M8XP-J3VC',
  'T2RB-6HNW',
  'Z9LE-K4GA',
  'C5YU-81FS',
  'Q3DM-7PXT',
  'H6WN-2BRJ',
  'V8GK-5ELZ',
  'B1TC-9QMY',
  'R7SA-4JUD',
];

interface PasswordErrors {
  current?: string;
  next?: string;
  confirm?: string;
}

const validatePassword = (current: string, next: string, confirm: string, submitted: boolean): PasswordErrors => {
  const errors: PasswordErrors = {};
  if (submitted && !current) errors.current = 'Enter your current password.';
  if ((submitted || next.length > 0) && next.length < PASSWORD_MIN) {
    errors.next = `Use at least ${PASSWORD_MIN} characters.`;
  }
  if ((submitted || confirm.length > 0) && confirm !== next) errors.confirm = 'Passwords do not match.';

  return errors;
};

type PasswordStatus = 'idle' | 'pending' | 'updated';

interface PanelHeadingProps {
  title: string;
  description: string;
}

const PanelHeading = ({ title, description }: PanelHeadingProps) => {
  return (
    <div className="flex flex-col gap-1">
      <SettingsPanelTitle>{title}</SettingsPanelTitle>
      <SettingsPanelDescription>{description}</SettingsPanelDescription>
    </div>
  );
};

const usePasswordForm = () => {
  const [current, setCurrent] = React.useState('');
  const [next, setNext] = React.useState('');
  const [confirm, setConfirm] = React.useState('');
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const [status, setStatus] = React.useState<PasswordStatus>('idle');
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  React.useEffect(() => () => clearTimeout(timer.current), []);

  const handleChange = (setter: (value: string) => void, value: string) => {
    setter(value);
    if (status === 'updated') setStatus('idle');
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitted(true);
    if (Object.keys(validatePassword(current, next, confirm, true)).length > 0) return;

    setStatus('pending');
    timer.current = setTimeout(() => {
      setCurrent('');
      setNext('');
      setConfirm('');
      setIsSubmitted(false);
      setStatus('updated');
    }, 900);
  };

  return {
    current,
    next,
    confirm,
    errors: validatePassword(current, next, confirm, isSubmitted),
    status,
    isTouched: current.length > 0 || next.length > 0 || confirm.length > 0,
    onCurrentChange: (value: string) => handleChange(setCurrent, value),
    onNextChange: (value: string) => handleChange(setNext, value),
    onConfirmChange: (value: string) => handleChange(setConfirm, value),
    onSubmit: handleSubmit,
  };
};

interface PasswordFieldProps {
  /** Names the field in its ids: `settings-<field>-password` and `settings-<field>-error`. */
  field: 'current' | 'new' | 'confirm';
  label: string;
  value: string;
  error?: string;
  autoComplete: 'current-password' | 'new-password';
  minLength?: number;
  onValueChange: (value: string) => void;
  /** Sits inside the input after the field, e.g. the strength meter. */
  children?: React.ReactNode;
}

const PasswordField = ({
  field,
  label,
  value,
  error,
  autoComplete,
  minLength,
  onValueChange,
  children,
}: PasswordFieldProps) => {
  const id = `settings-${field}-password`;
  const errorId = `settings-${field}-error`;

  return (
    <Field className="gap-2" data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <PasswordInput id={id} value={value} onValueChange={onValueChange}>
        <PasswordInputField
          autoComplete={autoComplete}
          minLength={minLength}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        />
        {children}
      </PasswordInput>
      <FieldError id={errorId}>{error}</FieldError>
    </Field>
  );
};

interface PasswordFooterProps {
  status: PasswordStatus;
  isTouched: boolean;
}

const PasswordFooter = ({ status, isTouched }: PasswordFooterProps) => {
  return (
    <SettingsPanelFooter>
      <Button type="button" variant="link" size="sm" className="me-auto h-auto">
        Forgot your password?
      </Button>
      {status === 'updated' ? (
        <span role="status" className={cn(SWAP, 'flex items-center gap-1.5 text-xs text-success')}>
          <Check aria-hidden className="size-3.5" />
          Password updated
        </span>
      ) : null}
      <Button
        type="submit"
        form="settings-password-form"
        size="sm"
        disabled={!isTouched || status === 'pending'}
        aria-busy={status === 'pending' || undefined}
      >
        {status === 'pending' ? (
          <>
            <Spinner aria-hidden className="motion-reduce:animate-none" />
            Updating
          </>
        ) : (
          'Update password'
        )}
      </Button>
    </SettingsPanelFooter>
  );
};

type ChangePasswordPanelProps = ReturnType<typeof usePasswordForm>;

const ChangePasswordPanel = ({
  current,
  next,
  confirm,
  errors,
  status,
  isTouched,
  onCurrentChange,
  onNextChange,
  onConfirmChange,
  onSubmit,
}: ChangePasswordPanelProps) => {
  return (
    <SettingsPanel>
      <SettingsPanelHeader>
        <PanelHeading
          title="Password"
          description="Use at least 8 characters. A passphrase is easier to remember and harder to guess."
        />
      </SettingsPanelHeader>
      <form id="settings-password-form" noValidate className="px-5 py-5" onSubmit={onSubmit}>
        <FieldGroup className="gap-5">
          <PasswordField
            field="current"
            label="Current password"
            value={current}
            error={errors.current}
            autoComplete="current-password"
            onValueChange={onCurrentChange}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <PasswordField
              field="new"
              label="New password"
              value={next}
              error={errors.next}
              autoComplete="new-password"
              minLength={PASSWORD_MIN}
              onValueChange={onNextChange}
            >
              <PasswordInputStrength />
            </PasswordField>
            <PasswordField
              field="confirm"
              label="Confirm new password"
              value={confirm}
              error={errors.confirm}
              autoComplete="new-password"
              onValueChange={onConfirmChange}
            />
          </div>
        </FieldGroup>
      </form>
      <PasswordFooter status={status} isTouched={isTouched} />
    </SettingsPanel>
  );
};

const useTwoFactor = () => {
  const [isEnabled, setIsEnabled] = React.useState(false);
  const [areCodesShown, setAreCodesShown] = React.useState(false);

  const handleEnabledChange = (checked: boolean) => {
    setIsEnabled(checked);
    if (!checked) setAreCodesShown(false);
  };

  return {
    isEnabled,
    areCodesShown,
    onEnabledChange: handleEnabledChange,
    onCodesToggle: () => setAreCodesShown((shown) => !shown),
  };
};

interface RecoveryCodesProps {
  isShown: boolean;
  onToggle: () => void;
}

const RecoveryCodes = ({ isShown, onToggle }: RecoveryCodesProps) => {
  return (
    <div className={SWAP}>
      <SettingsPanelItem
        label="Recovery codes"
        description="Ten one-time codes for when you lose your phone. 10 of 10 left."
      >
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-expanded={isShown}
          aria-controls="settings-recovery-codes"
          onClick={onToggle}
        >
          {isShown ? 'Hide codes' : 'View codes'}
        </Button>
      </SettingsPanelItem>
      {isShown ? (
        <div id="settings-recovery-codes" className={cn(SWAP, 'flex flex-col gap-3 px-5 pb-4')}>
          <ul
            aria-label="Recovery codes"
            dir="ltr"
            className="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-5"
          >
            {RECOVERY_CODES.map((code) => (
              <li
                key={code}
                className="bg-background px-3 py-2 text-center text-sm tracking-wide text-foreground tabular-nums select-all"
              >
                {code}
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">
            Each code works once. Store them somewhere safe, like a password manager.
          </p>
        </div>
      ) : null}
    </div>
  );
};

type TwoFactorPanelProps = ReturnType<typeof useTwoFactor>;

const TwoFactorPanel = ({ isEnabled, areCodesShown, onEnabledChange, onCodesToggle }: TwoFactorPanelProps) => {
  return (
    <SettingsPanel>
      <SettingsPanelHeader>
        <PanelHeading
          title="Two-factor authentication"
          description="A second step at sign-in, using an authenticator app."
        />
      </SettingsPanelHeader>
      <SettingsPanelGroup>
        <SettingsPanelItem
          htmlFor="settings-2fa"
          label="Authenticator app"
          description={
            isEnabled
              ? 'Enabled. You will be asked for a code on new devices.'
              : 'Codes from Google Authenticator, 1Password, or similar.'
          }
          badge={
            isEnabled ? (
              <Badge variant="secondary">
                <ShieldCheck aria-hidden />
                On
              </Badge>
            ) : (
              <Badge variant="secondary">Recommended</Badge>
            )
          }
        >
          <Switch id="settings-2fa" checked={isEnabled} onCheckedChange={onEnabledChange} />
        </SettingsPanelItem>
        {isEnabled ? <RecoveryCodes isShown={areCodesShown} onToggle={onCodesToggle} /> : null}
      </SettingsPanelGroup>
    </SettingsPanel>
  );
};

const useSessions = () => {
  const [sessions, setSessions] = React.useState<readonly Session[]>(SESSIONS);
  const [isSignOutAllOpen, setIsSignOutAllOpen] = React.useState(false);

  const handleSignOutAll = () => {
    setIsSignOutAllOpen(false);
    setSessions((previous) => previous.filter((session) => session.current));
  };

  return {
    sessions,
    isSignOutAllOpen,
    onSignOutAllOpenChange: setIsSignOutAllOpen,
    onRevoke: (id: string) => setSessions((previous) => previous.filter((session) => session.id !== id)),
    onSignOutAll: handleSignOutAll,
  };
};

const describeOtherSessions = (count: number) => {
  if (count === 0) return 'Only this device is signed in.';

  return `${count} other ${count === 1 ? 'device' : 'devices'} signed in.`;
};

interface SignOutAllDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** No other device is signed in, so there is nothing to sign out. */
  isDisabled: boolean;
  onConfirm: () => void;
}

const SignOutAllDialog = ({ isOpen, onOpenChange, isDisabled, onConfirm }: SignOutAllDialogProps) => {
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogTrigger asChild>
        <Button type="button" variant="outline" size="sm" disabled={isDisabled}>
          Sign out all other devices
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent data-slot="settings-sign-out-all-dialog">
        <AlertDialogHeader>
          <AlertDialogTitle>Sign out all other devices?</AlertDialogTitle>
          <AlertDialogDescription>
            Every session except this one ends right away. Those devices need your password to sign back in.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>
            Sign out all
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

type SessionsPanelProps = ReturnType<typeof useSessions>;

const SessionsPanel = ({
  sessions,
  isSignOutAllOpen,
  onSignOutAllOpenChange,
  onRevoke,
  onSignOutAll,
}: SessionsPanelProps) => {
  const otherCount = sessions.filter((session) => !session.current).length;

  return (
    <SettingsPanel>
      <SettingsPanelHeader>
        <PanelHeading
          title="Active sessions"
          description="Devices signed in to your account. Revoke anything you do not recognise."
        />
        <span className="shrink-0 text-xs text-muted-foreground uppercase">
          {sessions.length} {sessions.length === 1 ? 'device' : 'devices'}
        </span>
      </SettingsPanelHeader>
      <SettingsPanelSessions>
        {sessions.map((session) => (
          <SettingsPanelSession
            key={session.id}
            device={session.device}
            location={session.location}
            lastActive={session.lastActive}
            current={session.current}
            icon={session.icon}
            onRevoke={() => onRevoke(session.id)}
          />
        ))}
      </SettingsPanelSessions>
      <SettingsPanelFooter className="justify-between">
        <span className="text-xs text-muted-foreground">{describeOtherSessions(otherCount)}</span>
        <SignOutAllDialog
          isOpen={isSignOutAllOpen}
          onOpenChange={onSignOutAllOpenChange}
          isDisabled={otherCount === 0}
          onConfirm={onSignOutAll}
        />
      </SettingsPanelFooter>
    </SettingsPanel>
  );
};

const useNotificationSettings = () => {
  const [isPaused, setIsPaused] = React.useState(false);
  const [prefs, setPrefs] = React.useState(NOTIFICATION_DEFAULTS);
  const [saved, setSaved] = React.useState({
    isPaused: false,
    prefs: NOTIFICATION_DEFAULTS,
  });
  const isDirty = isPaused !== saved.isPaused || NOTIFICATION_KEYS.some((key) => prefs[key] !== saved.prefs[key]);

  const handleCancel = () => {
    setIsPaused(saved.isPaused);
    setPrefs(saved.prefs);
  };

  return {
    isPaused,
    prefs,
    isDirty,
    onPausedChange: setIsPaused,
    onPrefChange: (key: NotificationKey, checked: boolean) => setPrefs((previous) => ({ ...previous, [key]: checked })),
    onCancel: handleCancel,
    onSave: () => setSaved({ isPaused, prefs }),
  };
};

type NotificationsPanelProps = ReturnType<typeof useNotificationSettings>;

const NotificationsPanel = ({
  isPaused,
  prefs,
  isDirty,
  onPausedChange,
  onPrefChange,
  onCancel,
  onSave,
}: NotificationsPanelProps) => {
  return (
    <SettingsPanel>
      <SettingsPanelHeader>
        <PanelHeading
          title="Email notifications"
          description="Sent to hello@mohammadshehadeh.com. Pausing keeps your choices for when you come back."
        />
        <Field orientation="horizontal" className="w-auto shrink-0 gap-2">
          <FieldLabel htmlFor="settings-pause-all">Pause all</FieldLabel>
          <Switch id="settings-pause-all" checked={isPaused} onCheckedChange={onPausedChange} />
        </Field>
      </SettingsPanelHeader>
      {NOTIFICATION_GROUPS.map((group) => (
        <SettingsPanelGroup key={group.label} label={group.label}>
          {group.rows.map((row) => {
            const id = `settings-notify-${row.key}`;

            return (
              <SettingsPanelItem
                key={row.key}
                htmlFor={id}
                label={row.label}
                description={row.description}
                data-disabled={isPaused || undefined}
              >
                <Switch
                  id={id}
                  checked={!isPaused && prefs[row.key]}
                  disabled={isPaused}
                  onCheckedChange={(checked) => onPrefChange(row.key, checked)}
                />
              </SettingsPanelItem>
            );
          })}
        </SettingsPanelGroup>
      ))}
      <SettingsPanelFooter>
        <Button type="button" variant="ghost" size="sm" disabled={!isDirty} onClick={onCancel}>
          Cancel
        </Button>
        <Button type="button" size="sm" disabled={!isDirty} onClick={onSave}>
          Save changes
        </Button>
      </SettingsPanelFooter>
    </SettingsPanel>
  );
};

const Settings02 = () => {
  // Tab content unmounts while its tab is hidden; held here, what the panels edit survives a tab switch.
  const passwordForm = usePasswordForm();
  const twoFactor = useTwoFactor();
  const sessions = useSessions();
  const notifications = useNotificationSettings();

  return (
    <section data-slot="settings-02-block" className="min-h-svh w-full bg-background">
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <div className={cn(ENTER, 'mb-6 flex flex-col gap-1')}>
          <span className="text-xs text-muted-foreground uppercase">Account</span>
          <h1 className="text-2xl font-semibold tracking-[-0.02em]">Security and notifications</h1>
          <p className="text-sm text-muted-foreground">
            Keep your account locked down and decide what reaches your inbox.
          </p>
        </div>

        <Tabs defaultValue="security" style={{ animationDelay: '60ms' }} className={ENTER}>
          <TabsList variant="line" className="w-full justify-start">
            <TabsTrigger value="security" className="flex-none">
              Security
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex-none">
              Notifications
            </TabsTrigger>
          </TabsList>

          <TabsContent value="security" className={cn(SWAP, 'mt-4')}>
            <div className="flex flex-col gap-6">
              <ChangePasswordPanel {...passwordForm} />
              <TwoFactorPanel {...twoFactor} />
              <SessionsPanel {...sessions} />
            </div>
          </TabsContent>

          <TabsContent value="notifications" className={cn(SWAP, 'mt-4')}>
            <div className="flex flex-col gap-6">
              <NotificationsPanel {...notifications} />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
};

export {
  SettingsPanel,
  SettingsPanelHeader,
  SettingsPanelTitle,
  SettingsPanelDescription,
  SettingsPanelGroup,
  SettingsPanelItem,
  SettingsPanelSessions,
  SettingsPanelSession,
  SettingsPanelFooter,
};

export default Settings02;
