'use client';

import * as React from 'react';
import { Check, CircleCheck, TriangleAlert } from 'lucide-react';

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
import { Avatar, AvatarFallback, AvatarImage } from '@/registry/hirael/bases/base/ui/avatar';
import { Badge } from '@/registry/hirael/bases/base/ui/badge';
import { Button } from '@/registry/hirael/bases/base/ui/button';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from '@/registry/hirael/bases/base/ui/field';
import { Input } from '@/registry/hirael/bases/base/ui/input';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/registry/hirael/bases/base/ui/input-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/registry/hirael/bases/base/ui/select';
import { Textarea } from '@/registry/hirael/bases/base/ui/textarea';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-2 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const stagger = (index: number): React.CSSProperties => ({ animationDelay: `${index * 60}ms` });

type SettingsProps = React.ComponentProps<'div'>;

const Settings = ({ className, ...props }: SettingsProps) => {
  return (
    <div
      data-slot="settings"
      className={cn('grid w-full gap-6 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-10', className)}
      {...props}
    />
  );
};

type SettingsNavProps = React.ComponentProps<'nav'>;

const SettingsNav = ({ className, children, ...props }: SettingsNavProps) => {
  return (
    <nav
      data-slot="settings-nav"
      aria-label="Settings sections"
      className={cn('md:sticky md:top-6 md:self-start', className)}
      {...props}
    >
      <ul className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-col md:overflow-visible md:px-0 md:pb-0">
        {children}
      </ul>
    </nav>
  );
};

interface SettingsNavItemProps extends React.ComponentProps<'a'> {
  active?: boolean;
}

const SettingsNavItem = ({ active = false, className, ...props }: SettingsNavItemProps) => {
  return (
    <li data-slot="settings-nav-item" className="shrink-0">
      <a
        data-active={active || undefined}
        aria-current={active ? 'page' : undefined}
        className={cn(
          'flex items-center rounded-md px-2.5 py-1.5 text-sm whitespace-nowrap transition-colors outline-none',
          'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          active
            ? 'bg-accent font-medium text-foreground'
            : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground',
          className,
        )}
        {...props}
      />
    </li>
  );
};

interface SettingsSectionProps extends React.ComponentProps<'section'> {
  /** Paints the border in the destructive tone for irreversible actions. */
  destructive?: boolean;
}

const SettingsSection = ({ destructive = false, className, ...props }: SettingsSectionProps) => {
  return (
    <section
      data-slot="settings-section"
      data-destructive={destructive || undefined}
      className={cn(
        'scroll-mt-6 overflow-hidden rounded-lg border bg-card text-card-foreground',
        destructive ? 'border-destructive/40' : 'border-border',
        className,
      )}
      {...props}
    />
  );
};

type SettingsSectionHeaderProps = React.ComponentProps<'div'>;

const SettingsSectionHeader = ({ className, ...props }: SettingsSectionHeaderProps) => {
  return (
    <div
      data-slot="settings-section-header"
      className={cn('flex flex-col gap-1 border-b border-border px-5 py-4', className)}
      {...props}
    />
  );
};

type SettingsSectionTitleProps = React.ComponentProps<'h2'>;

const SettingsSectionTitle = ({ className, ...props }: SettingsSectionTitleProps) => {
  return (
    <h2
      data-slot="settings-section-title"
      className={cn('text-base font-semibold tracking-[-0.01em] text-foreground', className)}
      {...props}
    />
  );
};

type SettingsSectionDescriptionProps = React.ComponentProps<'p'>;

const SettingsSectionDescription = ({ className, ...props }: SettingsSectionDescriptionProps) => {
  return (
    <p data-slot="settings-section-description" className={cn('text-sm text-muted-foreground', className)} {...props} />
  );
};

interface SettingsRowProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  label: React.ReactNode;
  description?: React.ReactNode;
  /** Connects the label to the control so clicking it focuses the field. */
  htmlFor?: string;
  /** Shown under the control; also marks the row invalid. Pair it with `errorId` for the control's aria-describedby. */
  error?: React.ReactNode;
  errorId?: string;
  children?: React.ReactNode;
}

const SettingsRow = ({
  label,
  description,
  htmlFor,
  error,
  errorId,
  className,
  children,
  ...props
}: SettingsRowProps) => {
  return (
    <Field
      orientation="responsive"
      data-slot="settings-row"
      data-invalid={error ? true : undefined}
      className={cn('gap-3 px-5 py-4 @md/field-group:justify-between @md/field-group:gap-8', className)}
      {...props}
    >
      <FieldContent className="min-w-0 gap-0.5 @md/field-group:max-w-xs @md/field-group:pt-1.5">
        {htmlFor ? <FieldLabel htmlFor={htmlFor}>{label}</FieldLabel> : <FieldTitle>{label}</FieldTitle>}
        {description ? <FieldDescription>{description}</FieldDescription> : null}
      </FieldContent>
      <div className="flex w-full flex-col gap-2 @md/field-group:shrink-0 @md/field-group:basis-80">
        {children}
        {error ? <FieldError id={errorId}>{error}</FieldError> : null}
      </div>
    </Field>
  );
};

type SettingsFooterProps = React.ComponentProps<'div'>;

const SettingsFooter = ({ className, ...props }: SettingsFooterProps) => {
  return (
    <div
      data-slot="settings-footer"
      className={cn('flex items-center justify-end gap-2 border-t border-border bg-muted/30 px-5 py-3', className)}
      {...props}
    />
  );
};

const SECTIONS = [
  { id: 'profile', label: 'Profile' },
  { id: 'email', label: 'Email' },
  { id: 'preferences', label: 'Preferences' },
  { id: 'danger', label: 'Danger zone' },
] as const;

type SectionId = (typeof SECTIONS)[number]['id'];

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'ar', label: 'Arabic' },
  { value: 'de', label: 'German' },
  { value: 'fr', label: 'French' },
  { value: 'ja', label: 'Japanese' },
];

const TIMEZONES = [
  { value: 'Asia/Amman', label: 'Amman (GMT+3)' },
  { value: 'Europe/Berlin', label: 'Berlin (GMT+2)' },
  { value: 'Europe/London', label: 'London (GMT+1)' },
  { value: 'America/New_York', label: 'New York (GMT-4)' },
  { value: 'America/Los_Angeles', label: 'Los Angeles (GMT-7)' },
  { value: 'Asia/Tokyo', label: 'Tokyo (GMT+9)' },
];

const WEEK_STARTS = [
  { value: 'monday', label: 'Monday' },
  { value: 'saturday', label: 'Saturday' },
  { value: 'sunday', label: 'Sunday' },
];

const PROFILE = {
  name: 'Mohammad Shehadeh',
  username: 'mohammadshehadeh',
  bio: 'Building Hirael, a registry of the parts shadcn/ui leaves out.',
};

type Profile = typeof PROFILE;

const PREFERENCES = {
  language: 'en',
  timezone: 'Asia/Amman',
  weekStart: 'monday',
};

interface PreferenceOption {
  value: string;
  label: string;
}

interface PreferenceField {
  key: keyof typeof PREFERENCES;
  /** The select trigger's id, which the row label points at. */
  id: string;
  label: string;
  description?: string;
  options: readonly PreferenceOption[];
}

const PREFERENCE_FIELDS: readonly PreferenceField[] = [
  {
    key: 'language',
    id: 'settings-language',
    label: 'Language',
    description: 'The interface language. Content is not translated.',
    options: LANGUAGES,
  },
  {
    key: 'timezone',
    id: 'settings-timezone',
    label: 'Time zone',
    description: 'Times and reminders are shown in this zone.',
    options: TIMEZONES,
  },
  { key: 'weekStart', id: 'settings-week', label: 'Week starts on', options: WEEK_STARTS },
];

const BIO_MAX = 160;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ProfileErrors {
  name?: string;
  username?: string;
}

const validateProfile = (profile: Profile): ProfileErrors => {
  const errors: ProfileErrors = {};
  if (!profile.name.trim()) errors.name = 'Enter your name.';
  if (!profile.username) errors.username = 'Pick a username.';

  return errors;
};

const validateRecovery = (email: string) => {
  if (email && !EMAIL_PATTERN.test(email)) return "That doesn't look like a valid email.";

  return undefined;
};

const initialsOf = (name: string) => {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
};

const SectionNav = () => {
  const [activeId, setActiveId] = React.useState<SectionId>('profile');

  return (
    <SettingsNav style={stagger(1)} className={ENTER}>
      {SECTIONS.map((section) => (
        <SettingsNavItem
          key={section.id}
          href={`#${section.id}`}
          active={activeId === section.id}
          onClick={() => setActiveId(section.id)}
          className={cn(
            section.id === 'danger' && activeId !== section.id && 'text-destructive/80 hover:text-destructive',
          )}
        >
          {section.label}
        </SettingsNavItem>
      ))}
    </SettingsNav>
  );
};

interface SaveBarProps {
  isDirty: boolean;
  onCancel: () => void;
  onSave: () => void;
}

const SaveBar = ({ isDirty, onCancel, onSave }: SaveBarProps) => {
  return (
    <SettingsFooter>
      <Button type="button" variant="ghost" size="sm" disabled={!isDirty} onClick={onCancel}>
        Cancel
      </Button>
      <Button type="button" size="sm" disabled={!isDirty} onClick={onSave}>
        Save changes
      </Button>
    </SettingsFooter>
  );
};

interface AvatarFieldProps {
  /** The name being edited; its initials stand in until a picture is uploaded. */
  name: string;
}

const AvatarField = ({ name }: AvatarFieldProps) => {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(null);

  React.useEffect(() => {
    return () => {
      if (avatarUrl) URL.revokeObjectURL(avatarUrl);
    };
  }, [avatarUrl]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) setAvatarUrl(URL.createObjectURL(file));
    event.target.value = '';
  };

  return (
    <SettingsRow label="Avatar" description="PNG or JPG, at least 256 by 256.">
      <div className="flex items-center gap-3">
        <Avatar key={avatarUrl ?? 'initials'} size="lg">
          {avatarUrl ? <AvatarImage src={avatarUrl} alt="" className="object-cover" /> : null}
          <AvatarFallback>{initialsOf(name) || '?'}</AvatarFallback>
        </Avatar>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={handleChange}
        />
        <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
          Upload
        </Button>
        <Button type="button" variant="ghost" size="sm" disabled={!avatarUrl} onClick={() => setAvatarUrl(null)}>
          Remove
        </Button>
      </div>
    </SettingsRow>
  );
};

interface UsernameFieldProps {
  value: string;
  error?: string;
  onValueChange: (username: string) => void;
}

const UsernameField = ({ value, error, onValueChange }: UsernameFieldProps) => {
  return (
    <SettingsRow
      label="Username"
      description="Letters, numbers, and dashes only."
      htmlFor="settings-username"
      error={error}
      errorId="settings-username-error"
    >
      <InputGroup>
        <InputGroupAddon align="inline-start">
          <span className="text-muted-foreground">hirael.com/</span>
        </InputGroupAddon>
        <InputGroupInput
          id="settings-username"
          value={value}
          onChange={(event) => onValueChange(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
          autoComplete="username"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'settings-username-error' : undefined}
        />
      </InputGroup>
    </SettingsRow>
  );
};

interface BioFieldProps {
  value: string;
  onValueChange: (bio: string) => void;
}

const BioField = ({ value, onValueChange }: BioFieldProps) => {
  return (
    <SettingsRow label="Bio" description="A sentence or two. Shown on your public profile." htmlFor="settings-bio">
      <Textarea
        id="settings-bio"
        value={value}
        maxLength={BIO_MAX}
        rows={3}
        onChange={(event) => onValueChange(event.target.value)}
      />
      <span className="self-end text-xs text-muted-foreground tabular-nums">
        {value.length} / {BIO_MAX}
      </span>
    </SettingsRow>
  );
};

interface ProfileSectionProps {
  savedProfile: Profile;
  onSave: (profile: Profile) => void;
}

const ProfileSection = ({ savedProfile, onSave }: ProfileSectionProps) => {
  const [profile, setProfile] = React.useState(savedProfile);
  const [hasAttemptedSave, setHasAttemptedSave] = React.useState(false);
  const isDirty =
    profile.name !== savedProfile.name ||
    profile.username !== savedProfile.username ||
    profile.bio !== savedProfile.bio;
  const errors = hasAttemptedSave ? validateProfile(profile) : {};

  const handleCancel = () => {
    setProfile(savedProfile);
    setHasAttemptedSave(false);
  };

  const handleSave = () => {
    setHasAttemptedSave(true);
    if (Object.keys(validateProfile(profile)).length > 0) return;

    onSave(profile);
    setHasAttemptedSave(false);
  };

  return (
    <SettingsSection id="profile" style={stagger(2)} className={ENTER}>
      <SettingsSectionHeader>
        <SettingsSectionTitle>Profile</SettingsSectionTitle>
        <SettingsSectionDescription>How you appear to teammates and in shared links.</SettingsSectionDescription>
      </SettingsSectionHeader>
      <FieldGroup className="gap-0">
        <AvatarField name={profile.name} />
        <SettingsRow label="Full name" htmlFor="settings-name" error={errors.name} errorId="settings-name-error">
          <Input
            id="settings-name"
            value={profile.name}
            onChange={(event) => setProfile((previous) => ({ ...previous, name: event.target.value }))}
            autoComplete="name"
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? 'settings-name-error' : undefined}
          />
        </SettingsRow>
        <UsernameField
          value={profile.username}
          error={errors.username}
          onValueChange={(username) => setProfile((previous) => ({ ...previous, username }))}
        />
        <BioField value={profile.bio} onValueChange={(bio) => setProfile((previous) => ({ ...previous, bio }))} />
      </FieldGroup>
      <SaveBar isDirty={isDirty} onCancel={handleCancel} onSave={handleSave} />
    </SettingsSection>
  );
};

const PrimaryEmailRow = () => {
  return (
    <SettingsRow
      label="Email address"
      description="Changing it sends a confirmation to the new address."
      htmlFor="settings-email"
    >
      <div className="flex items-center gap-2">
        <Input
          id="settings-email"
          type="email"
          defaultValue="hello@mohammadshehadeh.com"
          autoComplete="email"
          readOnly
          className="flex-1"
        />
        <Badge variant="outline" className="shrink-0">
          <Check aria-hidden />
          Verified
        </Badge>
      </div>
      <Button type="button" variant="link" size="sm" className="h-auto self-start">
        Change email
      </Button>
    </SettingsRow>
  );
};

const EmailSection = () => {
  const [recovery, setRecovery] = React.useState('');
  const [savedRecovery, setSavedRecovery] = React.useState('');
  const [hasAttemptedSave, setHasAttemptedSave] = React.useState(false);
  const error = hasAttemptedSave ? validateRecovery(recovery) : undefined;

  const handleCancel = () => {
    setRecovery(savedRecovery);
    setHasAttemptedSave(false);
  };

  const handleSave = () => {
    setHasAttemptedSave(true);
    if (validateRecovery(recovery)) return;

    setSavedRecovery(recovery);
    setHasAttemptedSave(false);
  };

  return (
    <SettingsSection id="email" style={stagger(3)} className={ENTER}>
      <SettingsSectionHeader>
        <SettingsSectionTitle>Email</SettingsSectionTitle>
        <SettingsSectionDescription>Where sign-in links, receipts, and alerts go.</SettingsSectionDescription>
      </SettingsSectionHeader>
      <FieldGroup className="gap-0">
        <PrimaryEmailRow />
        <SettingsRow
          label="Recovery email"
          description="Used only if you lose access to your main address."
          htmlFor="settings-recovery"
          error={error}
          errorId="settings-recovery-error"
        >
          <Input
            id="settings-recovery"
            type="email"
            placeholder="you@hirael.com"
            value={recovery}
            onChange={(event) => setRecovery(event.target.value)}
            autoComplete="off"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'settings-recovery-error' : undefined}
          />
        </SettingsRow>
      </FieldGroup>
      <SaveBar isDirty={recovery !== savedRecovery} onCancel={handleCancel} onSave={handleSave} />
    </SettingsSection>
  );
};

const PreferencesSection = () => {
  const [prefs, setPrefs] = React.useState(PREFERENCES);
  const [savedPrefs, setSavedPrefs] = React.useState(PREFERENCES);
  const isDirty = PREFERENCE_FIELDS.some((field) => prefs[field.key] !== savedPrefs[field.key]);

  return (
    <SettingsSection id="preferences" style={stagger(4)} className={ENTER}>
      <SettingsSectionHeader>
        <SettingsSectionTitle>Preferences</SettingsSectionTitle>
        <SettingsSectionDescription>Language, time zone, and calendar defaults.</SettingsSectionDescription>
      </SettingsSectionHeader>
      <FieldGroup className="gap-0">
        {PREFERENCE_FIELDS.map((field) => (
          <SettingsRow key={field.key} label={field.label} description={field.description} htmlFor={field.id}>
            <Select
              items={field.options}
              value={prefs[field.key]}
              onValueChange={(value) => setPrefs((previous) => ({ ...previous, [field.key]: value ?? '' }))}
            >
              <SelectTrigger id={field.id} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {field.options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </SettingsRow>
        ))}
      </FieldGroup>
      <SaveBar isDirty={isDirty} onCancel={() => setPrefs(savedPrefs)} onSave={() => setSavedPrefs(prefs)} />
    </SettingsSection>
  );
};

interface DeletionScheduledNoticeProps {
  onCancel: () => void;
}

const DeletionScheduledNotice = ({ onCancel }: DeletionScheduledNoticeProps) => {
  return (
    <div className="flex flex-col gap-2 sm:items-end">
      <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
        <CircleCheck className="size-4 shrink-0 text-destructive" aria-hidden />
        Deletion scheduled. Your account closes in 30 days.
      </p>
      <Button type="button" variant="outline" size="sm" onClick={onCancel}>
        Cancel deletion
      </Button>
    </div>
  );
};

interface DangerZoneProps {
  /** The saved profile name, spelled out in the confirmation. */
  accountName: string;
}

const DangerZone = ({ accountName }: DangerZoneProps) => {
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const [isDeletionScheduled, setIsDeletionScheduled] = React.useState(false);

  const handleConfirmDelete = () => {
    setIsDeleteOpen(false);
    setIsDeletionScheduled(true);
  };

  return (
    <SettingsSection id="danger" destructive style={stagger(5)} className={ENTER}>
      <SettingsSectionHeader>
        <SettingsSectionTitle className="flex items-center gap-2">
          <TriangleAlert className="size-4 text-destructive" aria-hidden />
          Danger zone
        </SettingsSectionTitle>
        <SettingsSectionDescription>These actions cannot be undone. Take a moment.</SettingsSectionDescription>
      </SettingsSectionHeader>
      <SettingsRow
        label="Delete account"
        description="Removes your profile, workspaces you own, and all data within 30 days."
        className="sm:items-center"
      >
        {isDeletionScheduled ? <DeletionScheduledNotice onCancel={() => setIsDeletionScheduled(false)} /> : null}
        <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
          {isDeletionScheduled ? null : (
            <AlertDialogTrigger
              render={<Button type="button" variant="destructive" size="sm" className="sm:self-end" />}
            >
              Delete account
            </AlertDialogTrigger>
          )}
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete your account?</AlertDialogTitle>
              <AlertDialogDescription>
                This permanently deletes <span className="font-medium text-foreground">{accountName}</span> and every
                workspace you own. Teammates lose access immediately. There is no way back.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep account</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={handleConfirmDelete}>
                Delete account
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </SettingsRow>
    </SettingsSection>
  );
};

const Settings01 = () => {
  // Kept above the sections because the danger zone names the saved profile.
  const [savedProfile, setSavedProfile] = React.useState(PROFILE);

  return (
    <section data-slot="settings-01-block" className="min-h-svh w-full bg-background">
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <div className={cn(ENTER, 'mb-8 flex flex-col gap-1')}>
          <span className="text-xs text-muted-foreground uppercase">Account</span>
          <h1 className="text-2xl font-semibold tracking-[-0.02em]">Account settings</h1>
          <p className="text-sm text-muted-foreground">Your profile, contact email, and how the app behaves for you.</p>
        </div>

        <Settings>
          <SectionNav />

          <div className="flex min-w-0 flex-col gap-6">
            <ProfileSection savedProfile={savedProfile} onSave={setSavedProfile} />
            <EmailSection />
            <PreferencesSection />
            <DangerZone accountName={savedProfile.name} />
          </div>
        </Settings>
      </div>
    </section>
  );
};

export {
  Settings,
  SettingsNav,
  SettingsNavItem,
  SettingsSection,
  SettingsSectionHeader,
  SettingsSectionTitle,
  SettingsSectionDescription,
  SettingsRow,
  SettingsFooter,
};

export default Settings01;
