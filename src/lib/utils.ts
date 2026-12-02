import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatSize = (bytes: number) => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / k ** i).toFixed(2))} ${sizes[i]}`;
};

export const downloadFile = async (item: any) => {
  if (!item.file?.blob) return;

  const blob = item.file.blob;
  const name = item.file.name || `download_${Date.now()}`;

  try {
    // Try native share sheet first (best for mobile Safari)
    if (navigator.share && navigator.canShare) {
      const file = new File([blob], name, {
        type: blob.type || "application/pdf",
      });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: name });
        return;
      }
    }

    // Fallback: anchor download
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (err: any) {
    if (err?.name !== "AbortError") {
      // Last resort: open in new tab
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank");
    }
  }
};
