"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  HiOutlineArrowsPointingIn,
  HiOutlineArrowsPointingOut,
  HiOutlineArrowUturnLeft,
  HiOutlineArrowUturnRight,
  HiOutlineBackspace,
  HiOutlineBars3,
  HiOutlineBars3BottomLeft,
  HiOutlineBars3BottomRight,
  HiOutlineBold,
  HiOutlineChatBubbleBottomCenterText,
  HiOutlineCodeBracket,
  HiOutlineEye,
  HiOutlineItalic,
  HiOutlineLink,
  HiOutlineListBullet,
  HiOutlineMinus,
  HiOutlineNumberedList,
  HiOutlinePencilSquare,
  HiOutlinePhoto,
  HiOutlineStrikethrough,
  HiOutlineUnderline,
} from "react-icons/hi2";
import { toast } from "sonner";
import {
  cleanPastedHtml,
  PASTE_MODES,
  type PasteMode,
} from "@/components/admin/paste-cleaner";
import {
  contentToHtml,
  PROSE_CLASS,
} from "@/components/common/markdown-renderer";
import { cn } from "@/lib/utils";

const PASTE_MODE_KEY = "vecvel-admin-paste-mode";

function readPasteMode(): PasteMode {
  if (typeof window === "undefined") return "styles";
  const saved = window.localStorage.getItem(PASTE_MODE_KEY);
  return saved === "original" || saved === "plain" ? saved : "styles";
}

/** The last paste, kept so it can be redone in another mode. */
interface LastPaste {
  html: string;
  text: string;
  mode: PasteMode;
}

const toolButton =
  "p-1.5 rounded-sm text-muted-foreground hover:text-foreground hover:bg-sidebar-accent transition-colors";
const toolButtonOn = "p-1.5 rounded-sm bg-sidebar-accent text-foreground";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
  className?: string;
}

const INLINE_COMMANDS = [
  "bold",
  "italic",
  "underline",
  "strikeThrough",
  "insertUnorderedList",
  "insertOrderedList",
  "justifyLeft",
  "justifyCenter",
  "justifyRight",
] as const;

type ActiveState = Partial<Record<(typeof INLINE_COMMANDS)[number], boolean>>;

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write your content here...",
  minHeight = 220,
  className,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [active, setActive] = useState<ActiveState>({});
  const [blockFormat, setBlockFormat] = useState("");
  const [isCodeView, setIsCodeView] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const savedSelectionRef = useRef<Range | null>(null);
  const [pasteMode, setPasteMode] = useState<PasteMode>("styles");
  const [lastPaste, setLastPaste] = useState<LastPaste | null>(null);
  const plainPasteRef = useRef(false);

  useEffect(() => setPasteMode(readPasteMode()), []);

  function changePasteMode(mode: PasteMode) {
    setPasteMode(mode);
    window.localStorage.setItem(PASTE_MODE_KEY, mode);
  }

  // Reflect formatting state at current caret/selection
  const refreshActiveStates = useCallback(() => {
    if (typeof document === "undefined") return;
    const editor = editorRef.current;
    const sel = window.getSelection();

    if (
      !editor ||
      !sel ||
      sel.rangeCount === 0 ||
      !editor.contains(sel.anchorNode)
    ) {
      setActive({});
      setBlockFormat("");
      return;
    }

    const next: ActiveState = {};
    for (const cmd of INLINE_COMMANDS) {
      try {
        next[cmd] = document.queryCommandState(cmd);
      } catch {
        next[cmd] = false;
      }
    }
    setActive(next);

    let block = "";
    try {
      block = (document.queryCommandValue("formatBlock") || "").toLowerCase();
    } catch {
      block = "";
    }
    setBlockFormat(block);
  }, []);

  useEffect(() => {
    document.addEventListener("selectionchange", refreshActiveStates);
    return () =>
      document.removeEventListener("selectionchange", refreshActiveStates);
  }, [refreshActiveStates]);

  // Keep contentEditable synced when value changes from outside or when toggling view
  // biome-ignore lint/correctness/useExhaustiveDependencies: isCodeView re-syncs the editor when switching back from source view
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (el.innerHTML !== value && !isFocused) {
      el.innerHTML = contentToHtml(value || "");
    }
  }, [value, isFocused, isCodeView]);

  function toggleCodeView() {
    if (!isCodeView) {
      // Switching from Visual to Source: capture current visual HTML
      if (editorRef.current) {
        const html = editorRef.current.innerHTML;
        const cleaned = html === "<p><br></p>" || html === "<br>" ? "" : html;
        onChange(cleaned);
      }
      setIsCodeView(true);
    } else {
      // Switching from Source to Visual: push latest textarea value into contentEditable
      if (editorRef.current) {
        editorRef.current.innerHTML = contentToHtml(value || "");
      }
      setIsCodeView(false);
    }
  }

  function exec(command: string, arg?: string) {
    if (typeof document === "undefined") return;
    editorRef.current?.focus();
    try {
      document.execCommand(command, false, arg);
    } catch (e) {
      console.error(`execCommand error (${command}):`, e);
    }
    handleInput();
    refreshActiveStates();
  }

  function handleInput() {
    if (!editorRef.current) return;
    const html = editorRef.current.innerHTML;
    const cleaned = html === "<p><br></p>" || html === "<br>" ? "" : html;
    onChange(cleaned);
  }

  function handleBlockFormatChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const val = e.target.value;
    if (!val) {
      exec("formatBlock", "<p>");
    } else {
      exec("formatBlock", `<${val}>`);
    }
  }

  function openLinkModal() {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedSelectionRef.current = sel.getRangeAt(0).cloneRange();
    }
    setLinkUrl("");
    setIsLinkDialogOpen(true);
  }

  function applyLink() {
    if (savedSelectionRef.current) {
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(savedSelectionRef.current);
    }
    if (linkUrl.trim()) {
      let finalUrl = linkUrl.trim();
      if (
        !/^https?:\/\//i.test(finalUrl) &&
        !finalUrl.startsWith("/") &&
        !finalUrl.startsWith("mailto:")
      ) {
        finalUrl = `https://${finalUrl}`;
      }
      exec("createLink", finalUrl);
    }
    setIsLinkDialogOpen(false);
    setLinkUrl("");
    savedSelectionRef.current = null;
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadImage(file);
    if (imageInputRef.current) imageInputRef.current.value = "";
  }

  /** Puts clipboard content in at the caret, cleaned for the given mode. */
  function insertPaste(paste: LastPaste) {
    const html = cleanPastedHtml(paste.html, paste.text, paste.mode);
    if (html) exec("insertHTML", html);
  }

  function handlePaste(e: React.ClipboardEvent<HTMLDivElement>) {
    const data = e.clipboardData;
    const html = data.getData("text/html");
    const text = data.getData("text/plain");
    const image = Array.from(data.files).find((f) =>
      f.type.startsWith("image/"),
    );
    e.preventDefault();
    // A copied image (e.g. a screenshot) with no text uploads like the image button.
    if (image && !text.trim()) {
      setLastPaste(null);
      void uploadImage(image);
      return;
    }
    const paste: LastPaste = {
      html,
      text,
      mode: plainPasteRef.current ? "plain" : pasteMode,
    };
    plainPasteRef.current = false;
    insertPaste(paste);
    setLastPaste(paste);
  }

  /** Redoes the last paste in another mode. */
  function repaste(mode: PasteMode) {
    if (!lastPaste || mode === lastPaste.mode) return;
    exec("undo");
    const paste = { ...lastPaste, mode };
    insertPaste(paste);
    setLastPaste(paste);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    // Ctrl/Cmd+Shift+V pastes plain text, as in most editors.
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === "v") {
      plainPasteRef.current = true;
      return;
    }
    if (!e.metaKey && !e.ctrlKey && e.key.length === 1) setLastPaste(null);
  }

  async function uploadImage(file: File) {
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    setIsUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.url) {
        exec("insertImage", data.url);
        toast.success("Image inserted");
      } else {
        toast.error(data.message || "Failed to upload image");
      }
    } catch {
      toast.error("Error uploading image");
    } finally {
      setIsUploadingImage(false);
    }
  }

  const containerClass = isFullscreen
    ? "fixed inset-4 z-50 rounded-xl bg-background shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150"
    : cn(
        "rounded-md bg-surface-field flex flex-col",
        isFocused && "ring-1 ring-ring/60",
        className,
      );

  return (
    <div className={containerClass}>
      <div className="flex flex-wrap items-center gap-1 rounded-t-md bg-secondary/70 p-2 text-xs">
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => exec("undo")}
            className={toolButton}
            title="Undo (Ctrl+Z)"
          >
            <HiOutlineArrowUturnLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => exec("redo")}
            className={toolButton}
            title="Redo (Ctrl+Y)"
          >
            <HiOutlineArrowUturnRight className="h-4 w-4" />
          </button>
        </div>

        <div className="h-4 w-px bg-border mx-1" />

        <select
          value={
            ["h1", "h2", "h3", "p", "blockquote", "pre"].includes(blockFormat)
              ? blockFormat
              : "p"
          }
          onChange={handleBlockFormatChange}
          disabled={isCodeView}
          className="px-2 py-1 rounded-sm bg-surface-field text-foreground text-xs font-medium focus:outline-none"
          title="Paragraph / Heading Style"
        >
          <option value="p">Normal Text</option>
          <option value="h1">Heading 1</option>
          <option value="h2">Heading 2</option>
          <option value="h3">Heading 3</option>
          <option value="blockquote">Quote</option>
          <option value="pre">Code Block</option>
        </select>

        <div className="h-4 w-px bg-border mx-1" />

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            disabled={isCodeView}
            onClick={() => exec("bold")}
            className={cn(active.bold ? toolButtonOn : toolButton)}
            title="Bold"
          >
            <HiOutlineBold className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={isCodeView}
            onClick={() => exec("italic")}
            className={cn(active.italic ? toolButtonOn : toolButton)}
            title="Italic"
          >
            <HiOutlineItalic className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={isCodeView}
            onClick={() => exec("underline")}
            className={cn(active.underline ? toolButtonOn : toolButton)}
            title="Underline"
          >
            <HiOutlineUnderline className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={isCodeView}
            onClick={() => exec("strikeThrough")}
            className={cn(active.strikeThrough ? toolButtonOn : toolButton)}
            title="Strikethrough"
          >
            <HiOutlineStrikethrough className="h-4 w-4" />
          </button>
        </div>

        <div className="h-4 w-px bg-border mx-1" />

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            disabled={isCodeView}
            onClick={() => exec("insertUnorderedList")}
            className={cn(
              active.insertUnorderedList ? toolButtonOn : toolButton,
            )}
            title="Bullet List"
          >
            <HiOutlineListBullet className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={isCodeView}
            onClick={() => exec("insertOrderedList")}
            className={cn(active.insertOrderedList ? toolButtonOn : toolButton)}
            title="Numbered List"
          >
            <HiOutlineNumberedList className="h-4 w-4" />
          </button>
        </div>

        <div className="h-4 w-px bg-border mx-1" />

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            disabled={isCodeView}
            onClick={() => exec("justifyLeft")}
            className={cn(active.justifyLeft ? toolButtonOn : toolButton)}
            title="Align Left"
          >
            <HiOutlineBars3BottomLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={isCodeView}
            onClick={() => exec("justifyCenter")}
            className={cn(active.justifyCenter ? toolButtonOn : toolButton)}
            title="Align Center"
          >
            <HiOutlineBars3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={isCodeView}
            onClick={() => exec("justifyRight")}
            className={cn(active.justifyRight ? toolButtonOn : toolButton)}
            title="Align Right"
          >
            <HiOutlineBars3BottomRight className="h-4 w-4" />
          </button>
        </div>

        <div className="h-4 w-px bg-border mx-1" />

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            disabled={isCodeView}
            onClick={openLinkModal}
            className={toolButton}
            title="Insert Link"
          >
            <HiOutlineLink className="h-4 w-4" />
          </button>

          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            disabled={isUploadingImage || isCodeView}
            className="hidden"
          />
          <button
            type="button"
            disabled={isUploadingImage || isCodeView}
            onClick={() => imageInputRef.current?.click()}
            className={cn(toolButton, "disabled:opacity-50")}
            title="Upload & Insert Image (Google Drive/Storage)"
          >
            <HiOutlinePhoto className="h-4 w-4" />
          </button>

          <button
            type="button"
            disabled={isCodeView}
            onClick={() => exec("insertHorizontalRule")}
            className={toolButton}
            title="Horizontal Rule Divider"
          >
            <HiOutlineMinus className="h-4 w-4" />
          </button>

          <button
            type="button"
            disabled={isCodeView}
            onClick={() => exec("removeFormat")}
            className={toolButton}
            title="Clear Formatting"
          >
            <HiOutlineBackspace className="h-4 w-4" />
          </button>
        </div>

        <div className="ml-auto flex items-center gap-1">
          <label className="flex items-center gap-1.5 text-muted-foreground">
            <span className="hidden sm:inline">Paste as</span>
            <select
              value={pasteMode}
              onChange={(e) => changePasteMode(e.target.value as PasteMode)}
              disabled={isCodeView}
              className="rounded-sm bg-surface-field px-2 py-1 text-xs font-medium text-foreground focus:outline-none"
              title="How pasted text keeps its formatting. Ctrl/Cmd+Shift+V always pastes plain text."
            >
              {PASTE_MODES.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>

          <div className="h-4 w-px bg-border mx-1" />

          <button
            type="button"
            onClick={toggleCodeView}
            className={cn(
              "inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold transition-colors cursor-pointer outline-none focus:outline-none",
              isCodeView
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent",
            )}
            title="Toggle Raw Code/HTML View"
          >
            {isCodeView ? (
              <>
                <HiOutlineEye className="h-3.5 w-3.5" />
                <span>Visual</span>
              </>
            ) : (
              <>
                <HiOutlineCodeBracket className="h-3.5 w-3.5" />
                <span>Source</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className={toolButton}
            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Focus Mode"}
          >
            {isFullscreen ? (
              <HiOutlineArrowsPointingIn className="h-4 w-4" />
            ) : (
              <HiOutlineArrowsPointingOut className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      <div className="flex-1 relative overflow-auto p-4">
        <textarea
          value={value}
          onChange={(e) => {
            const next = e.target.value;
            onChange(next);
            if (editorRef.current) {
              editorRef.current.innerHTML = next || "";
            }
          }}
          style={{
            minHeight: isFullscreen ? "calc(100vh - 140px)" : minHeight,
          }}
          className={cn(
            "w-full h-full p-3 rounded-sm bg-surface-field text-foreground text-sm font-sans outline-none focus:outline-none focus:ring-0 leading-relaxed resize-y",
            !isCodeView && "hidden",
          )}
          placeholder="Edit raw HTML/Markdown source code..."
        />
        {/* biome-ignore lint/a11y/noStaticElementInteractions: contentEditable editor surface */}
        <div
          ref={editorRef}
          contentEditable={!isCodeView}
          onFocus={() => {
            setIsFocused(true);
            // New lines start a paragraph, the same block the public pages style.
            document.execCommand("defaultParagraphSeparator", false, "p");
          }}
          onPaste={handlePaste}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            setIsFocused(false);
            handleInput();
          }}
          onInput={handleInput}
          style={{
            minHeight: isFullscreen ? "calc(100vh - 140px)" : minHeight,
          }}
          className={cn(
            PROSE_CLASS,
            "outline-none focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/60 empty:before:pointer-events-none",
            isCodeView && "hidden",
          )}
          data-placeholder={placeholder}
        />
      </div>

      {lastPaste && !isCodeView ? (
        <div className="flex flex-wrap items-center gap-1.5 rounded-b-md bg-secondary/70 px-3 py-2 text-xs">
          <span className="text-muted-foreground">Pasted. Change to:</span>
          {PASTE_MODES.map((m) => (
            <button
              key={m.value}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => repaste(m.value)}
              aria-pressed={lastPaste.mode === m.value}
              className={cn(
                "rounded-sm px-2 py-1 font-medium transition-colors",
                lastPaste.mode === m.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-surface-field text-foreground hover:bg-sidebar-accent",
              )}
            >
              {m.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setLastPaste(null)}
            className="ml-auto rounded-sm px-2 py-1 text-muted-foreground hover:text-foreground"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {isLinkDialogOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="tone-card tone-surface rounded-md p-5 max-w-md w-full shadow-lg space-y-4">
            <h3 className="text-base font-bold text-foreground">
              Insert Hyperlink
            </h3>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
                Destination URL
              </label>
              <input
                type="text"
                // biome-ignore lint/a11y/noAutofocus: the link dialog opens on click and should take focus
                autoFocus
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    applyLink();
                  }
                }}
                placeholder="https://example.com"
                className="w-full px-3 py-2 text-sm rounded-sm bg-surface-field text-foreground focus:outline-none focus:ring-0"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsLinkDialogOpen(false)}
                className="px-3 py-1.5 text-xs font-semibold rounded-sm bg-secondary hover:bg-sidebar-accent transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={applyLink}
                className="px-4 py-1.5 text-xs font-semibold bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors shadow-xs"
              >
                Insert Link
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
