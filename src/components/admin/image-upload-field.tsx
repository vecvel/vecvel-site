"use client";

import { useRef, useState } from "react";
import {
  HiOutlineArrowPath,
  HiOutlineArrowUpTray,
  HiOutlinePhoto,
  HiOutlineTrash,
} from "react-icons/hi2";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ImageUploadFieldProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
  className?: string;
  helperText?: string;
}

export function ImageUploadField({
  value,
  onChange,
  label = "Image",
  placeholder = "https://... or upload image",
  required = false,
  className,
  helperText = "Upload an image (PNG, JPG, WebP, SVG, GIF up to 8MB) or paste a direct URL.",
}: ImageUploadFieldProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [previewError, setPreviewError] = useState(false);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error(
        "Please select an image file (PNG, JPG, WebP, SVG, GIF, etc.)",
      );
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      toast.error("File exceeds maximum size of 8MB");
      return;
    }

    setIsUploading(true);
    setPreviewError(false);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (res.ok && data.url) {
        onChange(data.url);
        toast.success("Image uploaded successfully");
      } else {
        toast.error(data.message || "Failed to upload image");
      }
    } catch {
      toast.error("Network error during image upload");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function handleClear() {
    onChange("");
    setPreviewError(false);
  }

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label} {required && <span className="text-destructive">*</span>}
        </label>
      )}

      <div className="flex items-center gap-2.5 w-full">
        <div className="h-10 w-10 rounded border border-border bg-muted/40 p-1 shrink-0 overflow-hidden flex items-center justify-center shadow-2xs">
          {value && !previewError ? (
            <img
              src={value}
              alt="Preview"
              className="h-full w-full object-contain rounded-xs"
              onError={() => setPreviewError(true)}
            />
          ) : (
            <HiOutlinePhoto className="h-5 w-5 text-muted-foreground/60" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <input
            type="text"
            required={required}
            placeholder={placeholder}
            value={value}
            onChange={(e) => {
              onChange(e.target.value);
              setPreviewError(false);
            }}
            className="w-full px-3.5 py-2 text-sm border border-input rounded bg-background text-foreground outline-none focus:outline-none focus:ring-0 focus:border-input transition-all placeholder:text-muted-foreground/50"
          />
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          disabled={isUploading}
          className="hidden"
          id={`upload-input-${label.replace(/\s+/g, "-").toLowerCase()}`}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-primary text-primary-foreground rounded hover:bg-primary/90 disabled:opacity-50 transition-colors shrink-0 shadow-xs cursor-pointer outline-none focus:outline-none"
          title="Upload from device to Google Drive / storage"
        >
          {isUploading ? (
            <>
              <HiOutlineArrowPath className="h-3.5 w-3.5 animate-spin" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              <HiOutlineArrowUpTray className="h-3.5 w-3.5" />
              <span>Upload</span>
            </>
          )}
        </button>

        {value && (
          <button
            type="button"
            onClick={handleClear}
            className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition-colors shrink-0 cursor-pointer outline-none focus:outline-none"
            title="Remove image URL"
          >
            <HiOutlineTrash className="h-4 w-4" />
          </button>
        )}
      </div>

      {helperText && (
        <p className="text-[11px] text-muted-foreground">{helperText}</p>
      )}
    </div>
  );
}
