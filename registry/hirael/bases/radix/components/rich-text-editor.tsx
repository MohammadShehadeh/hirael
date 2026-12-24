'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { Extension } from '@tiptap/core';
import Highlight from '@tiptap/extension-highlight';
import Placeholder from '@tiptap/extension-placeholder';
import TextAlign from '@tiptap/extension-text-align';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { type Editor, EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  Code,
  ExternalLink,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  Pencil,
  Pilcrow,
  Quote,
  Redo,
  Strikethrough,
  Trash2,
  Underline as UnderlineIcon,
  Undo,
  Unlink,
  X,
  type LucideIcon,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/registry/hirael/bases/radix/ui/button';
import { Input } from '@/registry/hirael/bases/radix/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/registry/hirael/bases/radix/ui/popover';
import { Separator } from '@/registry/hirael/bases/radix/ui/separator';
import { Skeleton } from '@/registry/hirael/bases/radix/ui/skeleton';
import { Toggle } from '@/registry/hirael/bases/radix/ui/toggle';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/registry/hirael/bases/radix/ui/tooltip';

const fakeSelectionPluginKey = new PluginKey('rich-text-editor-fake-selection');

interface FakeSelectionRange {
  from: number;
  to: number;
}

type FakeSelectionMeta = FakeSelectionRange | 'clear';

const SelectionHighlight = Extension.create({
  name: 'richTextEditorSelectionHighlight',

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: fakeSelectionPluginKey,
        state: {
          init: () => DecorationSet.empty,
          apply: (tr, old) => {
            const meta: FakeSelectionMeta | undefined = tr.getMeta(fakeSelectionPluginKey);
            if (meta === 'clear') return DecorationSet.empty;
            if (meta) {
              const deco = Decoration.inline(meta.from, meta.to, {
                class: 'fake-selection',
              });

              return DecorationSet.create(tr.doc, [deco]);
            }

            return old.map(tr.mapping, tr.doc);
          },
        },
        props: {
          decorations(state) {
            return this.getState(state);
          },
        },
      }),
    ];
  },
});

const showFakeSelection = (editor: Editor) => {
  const { from, to } = editor.state.selection;
  if (from === to) return;
  editor.view.dispatch(editor.state.tr.setMeta(fakeSelectionPluginKey, { from, to }));
};

const clearFakeSelection = (editor: Editor) => {
  editor.view.dispatch(editor.state.tr.setMeta(fakeSelectionPluginKey, 'clear'));
};

const DEFAULT_LABELS = {
  undo: 'Undo',
  redo: 'Redo',
  paragraph: 'Paragraph',
  heading1: 'Heading 1',
  heading2: 'Heading 2',
  heading3: 'Heading 3',
  bold: 'Bold',
  italic: 'Italic',
  underline: 'Underline',
  strikethrough: 'Strikethrough',
  code: 'Code',
  highlight: 'Highlight',
  alignLeft: 'Align left',
  alignCenter: 'Align center',
  alignRight: 'Align right',
  justify: 'Justify',
  bulletList: 'Bullet list',
  orderedList: 'Ordered list',
  blockquote: 'Blockquote',
  horizontalRule: 'Horizontal rule',
  link: 'Link',
  applyLink: 'Apply link',
  editLink: 'Edit link',
  removeLink: 'Remove link',
  cancel: 'Cancel',
};

export type RichTextEditorLabels = typeof DEFAULT_LABELS;

const RichTextEditorLabelsContext = React.createContext<RichTextEditorLabels>(DEFAULT_LABELS);

const RichTextEditorContext = React.createContext<Editor | null>(null);

const useRichTextEditor = (): Editor => {
  const editor = React.useContext(RichTextEditorContext);
  if (!editor) {
    throw new Error('Rich text editor parts must be rendered inside <RichTextEditor>.');
  }

  return editor;
};

const contentClassName = cn(
  'text-foreground selection:bg-primary/20',
  '[&_.ProseMirror_h1]:mt-6 [&_.ProseMirror_h1]:mb-3 [&_.ProseMirror_h1]:text-3xl [&_.ProseMirror_h1]:font-bold max-sm:[&_.ProseMirror_h1]:text-2xl',
  '[&_.ProseMirror_h2]:mt-5 [&_.ProseMirror_h2]:mb-2 [&_.ProseMirror_h2]:text-2xl [&_.ProseMirror_h2]:font-semibold max-sm:[&_.ProseMirror_h2]:text-xl',
  '[&_.ProseMirror_h3]:mt-4 [&_.ProseMirror_h3]:mb-2 [&_.ProseMirror_h3]:text-xl [&_.ProseMirror_h3]:font-semibold max-sm:[&_.ProseMirror_h3]:text-lg',
  '[&_.ProseMirror_p]:my-3 [&_.ProseMirror_p]:text-base [&_.ProseMirror_p]:leading-7 [&_.ProseMirror_p:first-child]:mt-0 [&_.ProseMirror_p:last-child]:mb-0',
  '[&_.ProseMirror_ul]:my-3 [&_.ProseMirror_ul]:ms-6 [&_.ProseMirror_ul]:list-disc',
  '[&_.ProseMirror_ol]:my-3 [&_.ProseMirror_ol]:ms-6 [&_.ProseMirror_ol]:list-decimal',
  '[&_.ProseMirror_li]:my-1 [&_.ProseMirror_li_p]:my-0',
  '[&_.ProseMirror_code]:rounded [&_.ProseMirror_code]:bg-muted [&_.ProseMirror_code]:px-1.5 [&_.ProseMirror_code]:py-0.5 [&_.ProseMirror_code]:font-mono [&_.ProseMirror_code]:text-sm',
  '[&_.ProseMirror_pre]:my-3 [&_.ProseMirror_pre]:overflow-x-auto [&_.ProseMirror_pre]:rounded-lg [&_.ProseMirror_pre]:border [&_.ProseMirror_pre]:border-border [&_.ProseMirror_pre]:bg-muted [&_.ProseMirror_pre]:p-4 max-sm:[&_.ProseMirror_pre]:text-xs',
  '[&_.ProseMirror_pre_code]:bg-transparent [&_.ProseMirror_pre_code]:p-0 [&_.ProseMirror_pre_code]:text-sm [&_.ProseMirror_pre_code]:leading-relaxed',
  '[&_.ProseMirror_blockquote]:my-3 [&_.ProseMirror_blockquote]:border-s-4 [&_.ProseMirror_blockquote]:border-primary [&_.ProseMirror_blockquote]:ps-4 [&_.ProseMirror_blockquote]:text-muted-foreground [&_.ProseMirror_blockquote]:italic',
  '[&_.ProseMirror_hr]:my-6 [&_.ProseMirror_hr]:border-t [&_.ProseMirror_hr]:border-border',
  '[&_.ProseMirror_mark]:rounded-sm [&_.ProseMirror_mark]:bg-primary [&_.ProseMirror_mark]:px-0.5 [&_.ProseMirror_mark]:text-primary-foreground',
  '[&_.ProseMirror_.fake-selection]:rounded-sm [&_.ProseMirror_.fake-selection]:bg-primary/20',
  '[&_.ProseMirror_p.is-editor-empty:first-child]:before:pointer-events-none [&_.ProseMirror_p.is-editor-empty:first-child]:before:float-start [&_.ProseMirror_p.is-editor-empty:first-child]:before:h-0 [&_.ProseMirror_p.is-editor-empty:first-child]:before:text-muted-foreground [&_.ProseMirror_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]',
);

const RichTextEditorContent = ({ className, ...props }: React.ComponentProps<'div'>) => {
  const editor = useRichTextEditor();

  return (
    <div data-slot="rich-text-editor-content" className={cn(contentClassName, className)} {...props}>
      <EditorContent editor={editor} />
    </div>
  );
};

export interface RichTextEditorButtonProps extends Omit<
  React.ComponentProps<typeof Toggle>,
  'children' | 'pressed' | 'onPressedChange'
> {
  tooltip: string;
  pressed?: boolean;
  onPressedChange?: () => void;
  children: React.ReactNode;
}

const RichTextEditorButton = ({
  tooltip,
  pressed = false,
  onPressedChange,
  disabled,
  className,
  children,
  ...props
}: RichTextEditorButtonProps) => {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Toggle
          data-slot="rich-text-editor-button"
          size="sm"
          pressed={pressed}
          onPressedChange={onPressedChange}
          disabled={disabled}
          aria-label={tooltip}
          className={className}
          {...props}
        >
          {children}
        </Toggle>
      </TooltipTrigger>
      <TooltipContent side="top">{tooltip}</TooltipContent>
    </Tooltip>
  );
};

const RichTextEditorSeparator = ({ className, ...props }: React.ComponentProps<typeof Separator>) => {
  return (
    <Separator
      data-slot="rich-text-editor-separator"
      orientation="vertical"
      className={cn('mx-1 h-6', className)}
      {...props}
    />
  );
};

const SCHEME = /^[a-z][a-z\d+-]*:/i;
const RELATIVE_HREF = /^[/#?.]/;
const EMAIL = /^[^\s/@]+@[^\s/@]+\.[^\s/@]+$/;

/**
 * The href a typed link gets. A bare domain becomes `https://…` and an email `mailto:…`; anything with a scheme, or a
 * path, anchor or query, stays as typed.
 */
export const normalizeLinkHref = (input: string): string => {
  const href = input.trim();
  if (SCHEME.test(href) || RELATIVE_HREF.test(href)) return href;
  if (EMAIL.test(href)) return `mailto:${href}`;

  return `https://${href}`;
};

/** An empty URL removes the link. */
const setLinkAtSelection = (editor: Editor, url: string) => {
  const chain = editor.chain().focus().extendMarkRange('link');
  if (url.trim() === '') chain.unsetLink().run();
  else chain.setLink({ href: normalizeLinkHref(url) }).run();
};

interface LinkPopoverTriggerProps {
  isLink: boolean;
}

const LinkPopoverTrigger = ({ isLink }: LinkPopoverTriggerProps) => {
  const labels = React.useContext(RichTextEditorLabelsContext);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <PopoverTrigger asChild>
          <Toggle data-slot="rich-text-editor-link-trigger" size="sm" pressed={isLink} aria-label={labels.link}>
            <LinkIcon />
          </Toggle>
        </PopoverTrigger>
      </TooltipTrigger>
      <TooltipContent side="top">{labels.link}</TooltipContent>
    </Tooltip>
  );
};

interface LinkPopoverFormProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  url: string;
  isLink: boolean;
  onUrlChange: (url: string) => void;
  onApply: () => void;
  onRemove: () => void;
}

const LinkPopoverForm = ({ inputRef, url, isLink, onUrlChange, onApply, onRemove }: LinkPopoverFormProps) => {
  const labels = React.useContext(RichTextEditorLabelsContext);

  // type="url" keeps the URL keyboard; noValidate lets "hirael.com" through to get its https:// instead of a browser error.
  return (
    <form
      noValidate
      className="flex items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        onApply();
      }}
    >
      <Input
        ref={inputRef}
        type="url"
        placeholder="https://hirael.com"
        value={url}
        onChange={(e) => onUrlChange(e.target.value)}
        className="h-8 text-sm"
      />
      <Button type="submit" variant="ghost" size="icon-sm" aria-label={labels.applyLink}>
        <Check />
      </Button>
      {isLink && (
        <Button type="button" variant="ghost" size="icon-sm" aria-label={labels.removeLink} onClick={onRemove}>
          <Trash2 className="text-destructive" />
        </Button>
      )}
    </form>
  );
};

const RichTextEditorLinkPopover = () => {
  const editor = useRichTextEditor();
  const [open, setOpen] = React.useState(false);
  const [url, setUrl] = React.useState('');
  const inputRef = React.useRef<HTMLInputElement>(null);

  const isLink = useEditorState({
    editor,
    selector: ({ editor }) => editor.isActive('link'),
  });

  const handleOpen = (nextOpen: boolean) => {
    if (nextOpen) {
      const existing: unknown = editor.getAttributes('link').href;
      setUrl(typeof existing === 'string' ? existing : '');
      showFakeSelection(editor);
    } else {
      clearFakeSelection(editor);
    }
    setOpen(nextOpen);
  };

  const commitLink = (nextUrl: string) => {
    clearFakeSelection(editor);
    setLinkAtSelection(editor, nextUrl);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={handleOpen}>
      <LinkPopoverTrigger isLink={isLink} />

      <PopoverContent
        data-slot="rich-text-editor-link-popover"
        className="w-80 p-3"
        align="start"
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          inputRef.current?.focus();
        }}
      >
        <LinkPopoverForm
          inputRef={inputRef}
          url={url}
          isLink={isLink}
          onUrlChange={setUrl}
          onApply={() => commitLink(url)}
          onRemove={() => commitLink('')}
        />
      </PopoverContent>
    </Popover>
  );
};

interface LinkTarget {
  el: HTMLAnchorElement;
  href: string;
}

const linkFromNode = (node: Node | null | undefined): HTMLAnchorElement | null => {
  const el = node instanceof HTMLElement ? node : node?.parentElement;

  return el?.closest('a') ?? null;
};

const linkAtSelection = (editor: Editor): HTMLAnchorElement | null => {
  if (!editor.isEditable || !editor.isActive('link')) return null;

  return linkFromNode(editor.view.domAtPos(editor.state.selection.from).node);
};

const selectLink = (editor: Editor, el: HTMLAnchorElement) => {
  const from = editor.view.posAtDOM(el, 0);
  const to = from + (el.textContent?.length ?? 0);

  return editor.chain().focus().setTextSelection({ from, to }).extendMarkRange('link');
};

interface LinkTargetControls {
  editingRef: React.RefObject<boolean>;
  show: (el: HTMLAnchorElement) => void;
  clearHide: () => void;
  scheduleHide: () => void;
}

const useLinkTargetEvents = (editor: Editor, { editingRef, show, clearHide, scheduleHide }: LinkTargetControls) => {
  const onSelectionUpdate = React.useEffectEvent(() => {
    if (editingRef.current) return;
    const el = linkAtSelection(editor);
    if (el) {
      clearHide();
      show(el);
    } else {
      scheduleHide();
    }
  });

  const onLinkOver = React.useEffectEvent((e: Event) => {
    if (!editor.isEditable) return;
    const el = linkFromNode(e.target instanceof Node ? e.target : null);
    if (el) {
      clearHide();
      show(el);
    }
  });

  const onLinkOut = React.useEffectEvent(() => scheduleHide());

  React.useEffect(() => {
    const onSelect = () => onSelectionUpdate();
    editor.on('selectionUpdate', onSelect);

    return () => {
      editor.off('selectionUpdate', onSelect);
    };
  }, [editor]);

  React.useEffect(() => {
    const dom = editor.view.dom;
    const onOver = (e: Event) => onLinkOver(e);
    const onOut = () => onLinkOut();
    dom.addEventListener('mouseover', onOver);
    dom.addEventListener('mouseout', onOut);

    return () => {
      dom.removeEventListener('mouseover', onOver);
      dom.removeEventListener('mouseout', onOut);
    };
  }, [editor]);
};

const useLinkTarget = (editor: Editor, isEditing: boolean) => {
  const [target, setTarget] = React.useState<LinkTarget | null>(null);
  const editingRef = React.useRef(false);
  const hideTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = React.useRef(0);

  React.useEffect(() => {
    editingRef.current = isEditing;
  }, [isEditing]);

  const clearHide = () => {
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
  };

  React.useEffect(
    () => () => {
      cancelAnimationFrame(rafRef.current);
      if (hideTimer.current) clearTimeout(hideTimer.current);
    },
    [],
  );

  const show = (el: HTMLAnchorElement) => {
    const href = el.getAttribute('href') ?? '';
    setTarget((prev) => (prev && prev.el === el && prev.href === href ? prev : { el, href }));
  };

  const followSelection = () => {
    const el = linkAtSelection(editor);
    if (el) show(el);
    else setTarget(null);
  };

  const scheduleHide = () => {
    clearHide();
    hideTimer.current = setTimeout(() => {
      if (editingRef.current) return;
      followSelection();
    }, 200);
  };

  const followSelectionNextFrame = () => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(followSelection);
  };

  useLinkTargetEvents(editor, { editingRef, show, clearHide, scheduleHide });

  return { target, setTarget, clearHide, scheduleHide, followSelectionNextFrame };
};

const useRepositionOnScroll = (target: LinkTarget | null) => {
  const [, reposition] = React.useReducer((n: number) => n + 1, 0);

  React.useEffect(() => {
    if (!target) return;
    let raf = 0;
    const scheduleReposition = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(reposition);
    };
    window.addEventListener('scroll', scheduleReposition, true);
    window.addEventListener('resize', scheduleReposition);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', scheduleReposition, true);
      window.removeEventListener('resize', scheduleReposition);
    };
  }, [target]);
};

const useFocusWhen = (isActive: boolean) => {
  const ref = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (isActive) ref.current?.focus();
  }, [isActive]);

  return ref;
};

interface LinkBubbleFrameProps {
  rect: DOMRect;
  onClose: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  children: React.ReactNode;
}

const LinkBubbleFrame = ({ rect, onClose, onMouseEnter, onMouseLeave, children }: LinkBubbleFrameProps) => {
  const labels = React.useContext(RichTextEditorLabelsContext);
  const below = rect.top < 64;

  return createPortal(
    <div
      data-slot="rich-text-editor-link-bubble"
      role="dialog"
      aria-label={labels.link}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          onClose();
        }
      }}
      style={{
        position: 'fixed',
        top: below ? rect.bottom + 8 : rect.top - 8,
        left: Math.max(8, rect.left),
        transform: below ? undefined : 'translateY(-100%)',
      }}
      className="z-50 flex max-w-[min(22rem,calc(100vw-1rem))] items-center gap-1 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md"
    >
      {children}
    </div>,
    document.body,
  );
};

interface LinkBubbleEditFormProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  draft: string;
  onDraftChange: (draft: string) => void;
  onApply: () => void;
  onCancel: () => void;
}

const LinkBubbleEditForm = ({ inputRef, draft, onDraftChange, onApply, onCancel }: LinkBubbleEditFormProps) => {
  const labels = React.useContext(RichTextEditorLabelsContext);

  return (
    <form
      className="flex items-center gap-1"
      onSubmit={(e) => {
        e.preventDefault();
        onApply();
      }}
    >
      <Input
        ref={inputRef}
        type="url"
        dir="ltr"
        placeholder="https://hirael.com"
        value={draft}
        onChange={(e) => onDraftChange(e.target.value)}
        className="h-8 w-56 text-sm"
      />
      <Button type="submit" variant="ghost" size="icon-sm" aria-label={labels.applyLink}>
        <Check />
      </Button>
      <Button type="button" variant="ghost" size="icon-sm" aria-label={labels.cancel} onClick={onCancel}>
        <X />
      </Button>
    </form>
  );
};

interface LinkBubbleActionsProps {
  href: string;
  onEdit: () => void;
  onRemove: () => void;
}

const LinkBubbleActions = ({ href, onEdit, onRemove }: LinkBubbleActionsProps) => {
  const labels = React.useContext(RichTextEditorLabelsContext);

  return (
    <>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        dir="ltr"
        className="flex min-w-0 items-center gap-1.5 px-2 text-sm text-primary underline-offset-2 hover:underline"
      >
        <ExternalLink className="size-3.5 shrink-0" />
        <span className="truncate">{href}</span>
      </a>
      <RichTextEditorSeparator className="h-5" />
      <Button type="button" variant="ghost" size="icon-sm" aria-label={labels.editLink} onClick={onEdit}>
        <Pencil className="size-4" />
      </Button>
      <Button type="button" variant="ghost" size="icon-sm" aria-label={labels.removeLink} onClick={onRemove}>
        <Unlink className="size-4" />
      </Button>
    </>
  );
};

const RichTextEditorLinkBubble = () => {
  const editor = useRichTextEditor();
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState('');
  const { target, setTarget, clearHide, scheduleHide, followSelectionNextFrame } = useLinkTarget(editor, editing);
  useRepositionOnScroll(target);
  const inputRef = useFocusWhen(editing);

  if (typeof document === 'undefined' || !target || !target.el.isConnected) return null;

  const rect = target.el.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return null;

  const applyEdit = () => {
    const href = draft.trim();
    setEditing(false);
    if (href === '') {
      selectLink(editor, target.el).unsetLink().run();
      setTarget(null);
    } else {
      selectLink(editor, target.el).setLink({ href }).run();
      followSelectionNextFrame();
    }
  };

  const removeLink = () => {
    selectLink(editor, target.el).unsetLink().run();
    setEditing(false);
    setTarget(null);
  };

  const closeBubble = () => {
    setEditing(false);
    setTarget(null);
    editor.commands.focus();
  };

  return (
    <LinkBubbleFrame rect={rect} onClose={closeBubble} onMouseEnter={clearHide} onMouseLeave={scheduleHide}>
      {editing ? (
        <LinkBubbleEditForm
          inputRef={inputRef}
          draft={draft}
          onDraftChange={setDraft}
          onApply={applyEdit}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <LinkBubbleActions
          href={target.href}
          onEdit={() => {
            setDraft(target.href);
            setEditing(true);
          }}
          onRemove={removeLink}
        />
      )}
    </LinkBubbleFrame>
  );
};

interface ToolbarAction {
  label: keyof RichTextEditorLabels;
  icon: LucideIcon;
  iconClassName?: string;
  run: (editor: Editor) => void;
  isActive?: (editor: Editor) => boolean;
  isDisabled?: (editor: Editor) => boolean;
}

const HISTORY_ACTIONS: ToolbarAction[] = [
  {
    label: 'undo',
    icon: Undo,
    iconClassName: 'rtl:-scale-x-100',
    run: (editor) => editor.chain().focus().undo().run(),
    isDisabled: (editor) => !editor.can().undo(),
  },
  {
    label: 'redo',
    icon: Redo,
    iconClassName: 'rtl:-scale-x-100',
    run: (editor) => editor.chain().focus().redo().run(),
    isDisabled: (editor) => !editor.can().redo(),
  },
];

const HEADING_ACTIONS: ToolbarAction[] = [
  {
    label: 'paragraph',
    icon: Pilcrow,
    run: (editor) => editor.chain().focus().setParagraph().run(),
    isActive: (editor) => editor.isActive('paragraph'),
  },
  {
    label: 'heading1',
    icon: Heading1,
    run: (editor) => editor.chain().focus().toggleHeading({ level: 1 }).run(),
    isActive: (editor) => editor.isActive('heading', { level: 1 }),
  },
  {
    label: 'heading2',
    icon: Heading2,
    run: (editor) => editor.chain().focus().toggleHeading({ level: 2 }).run(),
    isActive: (editor) => editor.isActive('heading', { level: 2 }),
  },
  {
    label: 'heading3',
    icon: Heading3,
    run: (editor) => editor.chain().focus().toggleHeading({ level: 3 }).run(),
    isActive: (editor) => editor.isActive('heading', { level: 3 }),
  },
];

const MARK_ACTIONS: ToolbarAction[] = [
  {
    label: 'bold',
    icon: Bold,
    run: (editor) => editor.chain().focus().toggleBold().run(),
    isActive: (editor) => editor.isActive('bold'),
  },
  {
    label: 'italic',
    icon: Italic,
    run: (editor) => editor.chain().focus().toggleItalic().run(),
    isActive: (editor) => editor.isActive('italic'),
  },
  {
    label: 'underline',
    icon: UnderlineIcon,
    run: (editor) => editor.chain().focus().toggleUnderline().run(),
    isActive: (editor) => editor.isActive('underline'),
  },
  {
    label: 'strikethrough',
    icon: Strikethrough,
    run: (editor) => editor.chain().focus().toggleStrike().run(),
    isActive: (editor) => editor.isActive('strike'),
  },
  {
    label: 'code',
    icon: Code,
    run: (editor) => editor.chain().focus().toggleCode().run(),
    isActive: (editor) => editor.isActive('code'),
  },
  {
    label: 'highlight',
    icon: Highlighter,
    run: (editor) => editor.chain().focus().toggleHighlight().run(),
    isActive: (editor) => editor.isActive('highlight'),
  },
];

const ALIGNMENT_ACTIONS: ToolbarAction[] = [
  {
    label: 'alignLeft',
    icon: AlignLeft,
    run: (editor) => editor.chain().focus().setTextAlign('left').run(),
    isActive: (editor) => editor.isActive({ textAlign: 'left' }),
  },
  {
    label: 'alignCenter',
    icon: AlignCenter,
    run: (editor) => editor.chain().focus().setTextAlign('center').run(),
    isActive: (editor) => editor.isActive({ textAlign: 'center' }),
  },
  {
    label: 'alignRight',
    icon: AlignRight,
    run: (editor) => editor.chain().focus().setTextAlign('right').run(),
    isActive: (editor) => editor.isActive({ textAlign: 'right' }),
  },
  {
    label: 'justify',
    icon: AlignJustify,
    run: (editor) => editor.chain().focus().setTextAlign('justify').run(),
    isActive: (editor) => editor.isActive({ textAlign: 'justify' }),
  },
];

const BLOCK_ACTIONS: ToolbarAction[] = [
  {
    label: 'bulletList',
    icon: List,
    run: (editor) => editor.chain().focus().toggleBulletList().run(),
    isActive: (editor) => editor.isActive('bulletList'),
  },
  {
    label: 'orderedList',
    icon: ListOrdered,
    run: (editor) => editor.chain().focus().toggleOrderedList().run(),
    isActive: (editor) => editor.isActive('orderedList'),
  },
  {
    label: 'blockquote',
    icon: Quote,
    run: (editor) => editor.chain().focus().toggleBlockquote().run(),
    isActive: (editor) => editor.isActive('blockquote'),
  },
  {
    label: 'horizontalRule',
    icon: Minus,
    run: (editor) => editor.chain().focus().setHorizontalRule().run(),
  },
];

const TOOLBAR_ACTIONS = [
  ...HISTORY_ACTIONS,
  ...HEADING_ACTIONS,
  ...MARK_ACTIONS,
  ...ALIGNMENT_ACTIONS,
  ...BLOCK_ACTIONS,
];

interface ToolbarActionState {
  isActive?: boolean;
  isDisabled?: boolean;
}

type ToolbarState = Partial<Record<keyof RichTextEditorLabels, ToolbarActionState>>;

const toolbarState = (editor: Editor): ToolbarState =>
  Object.fromEntries(
    TOOLBAR_ACTIONS.map((action) => [
      action.label,
      { isActive: action.isActive?.(editor), isDisabled: action.isDisabled?.(editor) },
    ]),
  );

interface ToolbarActionButtonProps extends ToolbarActionState {
  action: ToolbarAction;
}

const ToolbarActionButton = ({ action, isActive, isDisabled }: ToolbarActionButtonProps) => {
  const labels = React.useContext(RichTextEditorLabelsContext);
  const editor = useRichTextEditor();
  const Icon = action.icon;

  return (
    <RichTextEditorButton
      tooltip={labels[action.label]}
      pressed={isActive}
      onPressedChange={() => action.run(editor)}
      disabled={isDisabled}
    >
      <Icon className={cn('size-4', action.iconClassName)} />
    </RichTextEditorButton>
  );
};

interface ToolbarGroupProps {
  actions: ToolbarAction[];
  state: ToolbarState;
}

const ToolbarGroup = ({ actions, state }: ToolbarGroupProps) => {
  return (
    <>
      {actions.map((action) => (
        <ToolbarActionButton
          key={action.label}
          action={action}
          isActive={state[action.label]?.isActive}
          isDisabled={state[action.label]?.isDisabled}
        />
      ))}
    </>
  );
};

const DefaultToolbar = () => {
  const editor = useRichTextEditor();
  const state = useEditorState({
    editor,
    selector: ({ editor }) => toolbarState(editor),
  });

  return (
    <>
      <ToolbarGroup actions={HISTORY_ACTIONS} state={state} />
      <RichTextEditorSeparator />
      <ToolbarGroup actions={HEADING_ACTIONS} state={state} />
      <RichTextEditorSeparator />
      <ToolbarGroup actions={MARK_ACTIONS} state={state} />
      <RichTextEditorSeparator />
      <RichTextEditorLinkPopover />
      <RichTextEditorSeparator />
      <ToolbarGroup actions={ALIGNMENT_ACTIONS} state={state} />
      <RichTextEditorSeparator />
      <ToolbarGroup actions={BLOCK_ACTIONS} state={state} />
    </>
  );
};

const RichTextEditorToolbar = ({ className, children, ...props }: React.ComponentProps<'div'>) => {
  return (
    <TooltipProvider>
      <div
        data-slot="rich-text-editor-toolbar"
        className={cn('flex flex-wrap items-center gap-0.5 border-b border-border p-1', className)}
        {...props}
      >
        {children ?? <DefaultToolbar />}
      </div>
    </TooltipProvider>
  );
};

const BASE_EXTENSIONS = [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    bulletList: { keepMarks: true, keepAttributes: false },
    orderedList: { keepMarks: true, keepAttributes: false },
    link: {
      openOnClick: false,
      HTMLAttributes: {
        class: 'text-primary underline underline-offset-2 hover:text-primary/80',
        rel: 'noopener noreferrer',
        target: '_blank',
      },
    },
  }),
  TextAlign.configure({ types: ['heading', 'paragraph'] }),
  Highlight.configure({ multicolor: false }),
];

const EDITOR_PROPS = {
  attributes: {
    class: 'focus:outline-none min-h-[150px] px-3 py-2 text-base md:text-sm',
  },
};

interface EditorPropSyncOptions {
  editor: Editor | null;
  value: string | undefined;
  isEditable: boolean;
  placeholder: string;
}

const useEditorPropSync = ({ editor, value, isEditable, placeholder }: EditorPropSyncOptions) => {
  React.useEffect(() => {
    if (!editor) return;
    if (value !== undefined && value !== editor.getHTML()) {
      // A parent-driven value is not a user edit: don't echo it through onValueChange.
      const { from, to } = editor.state.selection;
      editor.commands.setContent(value, { emitUpdate: false });
      const end = editor.state.doc.content.size;
      editor.commands.setTextSelection({ from: Math.min(from, end), to: Math.min(to, end) });
    }
  }, [value, editor]);

  React.useEffect(() => {
    if (editor && editor.isEditable !== isEditable) {
      editor.setEditable(isEditable);
    }
  }, [isEditable, editor]);

  // The editor is created once, so a new placeholder is written into the live extension and redrawn.
  React.useEffect(() => {
    const extension = editor?.extensionManager.extensions.find((e) => e.name === Placeholder.name);
    if (!editor || !extension || extension.options.placeholder === placeholder) return;
    extension.options.placeholder = placeholder;
    editor.view.dispatch(editor.state.tr);
  }, [placeholder, editor]);
};

export interface RichTextEditorProps extends Omit<React.ComponentProps<'div'>, 'onChange'> {
  value?: string;
  onValueChange?: (value: string) => void;
  /** @deprecated Use `onValueChange`. */
  onChange?: (value: string) => void;
  defaultValue?: string;
  placeholder?: string;
  editable?: boolean;
  disabled?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  className?: string;
  /** Override the toolbar and link text, e.g. for another language. */
  labels?: Partial<RichTextEditorLabels>;
  children?: React.ReactNode;
}

interface UseEditorInstanceOptions extends Pick<
  RichTextEditorProps,
  'value' | 'onValueChange' | 'onChange' | 'onFocus' | 'onBlur'
> {
  defaultValue: string;
  placeholder: string;
  isEditable: boolean;
}

const useEditorInstance = ({
  value,
  defaultValue,
  placeholder,
  isEditable,
  onValueChange,
  onChange,
  onFocus,
  onBlur,
}: UseEditorInstanceOptions) => {
  const onChangeRef = React.useRef(onValueChange ?? onChange);
  const onFocusRef = React.useRef(onFocus);
  const onBlurRef = React.useRef(onBlur);
  React.useLayoutEffect(() => {
    onChangeRef.current = onValueChange ?? onChange;
    onFocusRef.current = onFocus;
    onBlurRef.current = onBlur;
  });

  const editor = useEditor({
    extensions: [
      ...BASE_EXTENSIONS,
      Placeholder.configure({
        placeholder,
        emptyEditorClass: 'is-editor-empty',
      }),
      SelectionHighlight,
    ],
    content: value ?? defaultValue,
    editable: isEditable,
    immediatelyRender: false,
    onUpdate: ({ editor: e }) => onChangeRef.current?.(e.getHTML()),
    onFocus: () => onFocusRef.current?.(),
    onBlur: () => onBlurRef.current?.(),
    editorProps: EDITOR_PROPS,
  });

  useEditorPropSync({ editor, value, isEditable, placeholder });

  return editor;
};

interface EditorSkeletonProps {
  className?: string;
}

const EditorSkeleton = ({ className }: EditorSkeletonProps) => {
  return (
    <div
      data-slot="rich-text-editor"
      className={cn('grow rounded-md border border-input bg-transparent shadow-xs', className)}
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-border p-2">
        {Array.from({ length: 18 }).map((_, i) => (
          <Skeleton key={i} className="size-7 rounded" />
        ))}
      </div>
      <div className="min-h-[150px] space-y-2.5 px-3 py-3">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
    </div>
  );
};

const RichTextEditor = ({
  value,
  onValueChange,
  onChange,
  defaultValue = '',
  placeholder = 'Write something…',
  editable = true,
  disabled = false,
  onFocus,
  onBlur,
  className,
  labels,
  children,
  ...props
}: RichTextEditorProps) => {
  const resolvedLabels = { ...DEFAULT_LABELS, ...labels };
  const isEditable = editable && !disabled;
  const editor = useEditorInstance({
    value,
    defaultValue,
    placeholder,
    isEditable,
    onValueChange,
    onChange,
    onFocus,
    onBlur,
  });

  if (!editor) return <EditorSkeleton className={className} />;

  return (
    <RichTextEditorContext.Provider value={editor}>
      <RichTextEditorLabelsContext.Provider value={resolvedLabels}>
        <div
          data-slot="rich-text-editor"
          aria-disabled={disabled || undefined}
          className={cn(
            'rounded-md border border-input bg-transparent shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40',
            disabled && 'cursor-not-allowed opacity-50',
            className,
          )}
          {...props}
        >
          {children ?? (
            <>
              {isEditable && <RichTextEditorToolbar />}
              <RichTextEditorContent />
              {isEditable && <RichTextEditorLinkBubble />}
            </>
          )}
        </div>
      </RichTextEditorLabelsContext.Provider>
    </RichTextEditorContext.Provider>
  );
};

export {
  RichTextEditor,
  RichTextEditorToolbar,
  RichTextEditorButton,
  RichTextEditorSeparator,
  RichTextEditorContent,
  RichTextEditorLinkPopover,
  RichTextEditorLinkBubble,
  useRichTextEditor,
};
