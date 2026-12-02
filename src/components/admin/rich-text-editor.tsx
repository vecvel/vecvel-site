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
import { cn } from "@/lib/utils";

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
      el.innerHTML = value || "";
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
        editorRef.current.innerHTML = value || "";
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
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  }

  const containerClass = isFullscreen
    ? "fixed inset-4 z-50 bg-card rounded border border-border shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150"
    : cn(
        "rounded border border-border bg-card shadow-xs flex flex-col",
        isFocused && "ring-1 ring-primary/40",
        className,
      );

  return (
    <div className={containerClass}>
      <div className="flex flex-wrap items-center gap-1 border-b border-border bg-muted/30 p-2 text-xs">
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => exec("undo")}
            className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            title="Undo (Ctrl+Z)"
          >
            <HiOutlineArrowUturnLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => exec("redo")}
            className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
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
          className="px-2 py-1 border border-input rounded bg-background text-foreground text-xs font-medium focus:outline-none"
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
            className={cn(
              "p-1.5 rounded transition-colors",
              active.bold
                ? "bg-primary/20 text-primary font-bold"
                : "text-muted-foreground hover:text-foreground hover:bg-accent",
            )}
            title="Bold"
          >
            <HiOutlineBold className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={isCodeView}
            onClick={() => exec("italic")}
            className={cn(
              "p-1.5 rounded transition-colors",
              active.italic
                ? "bg-primary/20 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-accent",
            )}
            title="Italic"
          >
            <HiOutlineItalic className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={isCodeView}
            onClick={() => exec("underline")}
            className={cn(
              "p-1.5 rounded transition-colors",
              active.underline
                ? "bg-primary/20 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-accent",
            )}
            title="Underline"
          >
            <HiOutlineUnderline className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={isCodeView}
            onClick={() => exec("strikeThrough")}
            className={cn(
              "p-1.5 rounded transition-colors",
              active.strikeThrough
                ? "bg-primary/20 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-accent",
            )}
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
              "p-1.5 rounded transition-colors",
              active.insertUnorderedList
                ? "bg-primary/20 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-accent",
            )}
            title="Bullet List"
          >
            <HiOutlineListBullet className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={isCodeView}
            onClick={() => exec("insertOrderedList")}
            className={cn(
              "p-1.5 rounded transition-colors",
              active.insertOrderedList
                ? "bg-primary/20 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-accent",
            )}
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
            className={cn(
              "p-1.5 rounded transition-colors",
              active.justifyLeft
                ? "bg-primary/20 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-accent",
            )}
            title="Align Left"
          >
            <HiOutlineBars3BottomLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={isCodeView}
            onClick={() => exec("justifyCenter")}
            className={cn(
              "p-1.5 rounded transition-colors",
              active.justifyCenter
                ? "bg-primary/20 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-accent",
            )}
            title="Align Center"
          >
            <HiOutlineBars3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={isCodeView}
            onClick={() => exec("justifyRight")}
            className={cn(
              "p-1.5 rounded transition-colors",
              active.justifyRight
                ? "bg-primary/20 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-accent",
            )}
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
            className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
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
            className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-accent disabled:opacity-50 transition-colors"
            title="Upload & Insert Image (Google Drive/Storage)"
          >
            <HiOutlinePhoto className="h-4 w-4" />
          </button>

          <button
            type="button"
            disabled={isCodeView}
            onClick={() => exec("insertHorizontalRule")}
            className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            title="Horizontal Rule Divider"
          >
            <HiOutlineMinus className="h-4 w-4" />
          </button>

          <button
            type="button"
            disabled={isCodeView}
            onClick={() => exec("removeFormat")}
            className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            title="Clear Formatting"
          >
            <HiOutlineBackspace className="h-4 w-4" />
          </button>
        </div>

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={toggleCodeView}
            className={cn(
              "inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold transition-colors cursor-pointer outline-none focus:outline-none",
              isCodeView
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-accent",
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
            className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-accent transition-colors cursor-pointer outline-none focus:outline-none"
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
            "w-full h-full p-3 border border-input rounded bg-background text-foreground text-sm font-sans outline-none focus:outline-none focus:ring-0 focus:border-input leading-relaxed resize-y",
            !isCodeView && "hidden",
          )}
          placeholder="Edit raw HTML/Markdown source code..."
        />
        {/* biome-ignore lint/a11y/noStaticElementInteractions: contentEditable editor surface */}
        <div
          ref={editorRef}
          contentEditable={!isCodeView}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            setIsFocused(false);
            handleInput();
          }}
          onInput={handleInput}
          style={{
            minHeight: isFullscreen ? "calc(100vh - 140px)" : minHeight,
          }}
          className={cn(
            "prose dark:prose-invert max-w-none text-foreground text-sm leading-relaxed outline-none focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-muted-foreground/60 empty:before:pointer-events-none font-sans",
            isCodeView && "hidden",
          )}
          data-placeholder={placeholder}
        />
      </div>

      {isLinkDialogOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded p-5 max-w-md w-full shadow-lg space-y-4">
            <h3 className="text-base font-bold text-foreground">
              Insert Hyperlink
            </h3>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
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
                className="w-full px-3 py-2 text-sm border border-input rounded bg-background text-foreground focus:outline-none focus:ring-0 focus:border-input"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsLinkDialogOpen(false)}
                className="px-3 py-1.5 text-xs font-semibold border border-border rounded hover:bg-accent transition-colors"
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
