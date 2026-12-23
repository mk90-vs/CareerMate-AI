import React, { useRef, useState } from "react";
import {
  FileText,
  Loader2,
  RefreshCw,
  Trash2,
  Upload,
} from "lucide-react";
import { extractTextFromFile, formatFileSize } from "../../services/fileParser";
import { Button } from "./Primitives";

interface UploadZoneProps {
  value: string;
  fileName: string | null;
  fileSize?: number;
  onChangeText: (text: string, meta?: { fileName: string | null; fileSize?: number }) => void;
  onLoadSample?: () => void;
  label?: string;
  compact?: boolean;
}

export function UploadZone({
  value,
  fileName,
  fileSize,
  onChangeText,
  onLoadSample,
  label = "Upload your CV (PDF or DOCX)",
  compact = false,
}: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const handleFile = async (file: File) => {
    setError(null);
    setLoading(true);
    try {
      const parsed = await extractTextFromFile(file);
      onChangeText(parsed.text, {
        fileName: parsed.fileName,
        fileSize: parsed.fileSize,
      });
      setShowPreview(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not read this document. Please try another file."
      );
    } finally {
      setLoading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
          {label}
        </span>
        {onLoadSample && (
          <button
            type="button"
            onClick={() => {
              setError(null);
              onLoadSample();
              setShowPreview(true);
            }}
            className="text-xs font-medium text-brand hover:underline cursor-pointer whitespace-nowrap"
          >
            Load sample CV (demo)
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />

      {!fileName ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const f = e.dataTransfer.files?.[0];
            if (f) handleFile(f);
          }}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
          }}
          className={`flex flex-col items-center justify-center text-center rounded-xl border-2 border-dashed cursor-pointer transition-colors ${
            compact ? "py-6 px-4" : "py-9 px-6"
          } ${
            dragging
              ? "border-brand bg-brand-soft"
              : "border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 hover:border-slate-400 dark:hover:border-slate-600"
          }`}
        >
          {loading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="w-7 h-7 animate-spin text-brand" />
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Extracting text from document...
              </p>
            </div>
          ) : (
            <>
              <div className="w-10 h-10 rounded-lg bg-brand-soft text-brand flex items-center justify-center mb-3">
                <Upload className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                Drop your CV here or click to browse
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Supports PDF and DOCX files · Max 6 MB · Extracted locally in your browser
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-4 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-brand-soft text-brand flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                {fileName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {fileSize ? formatFileSize(fileSize) : "Text loaded"} ·{" "}
                {value.split(/\s+/).filter(Boolean).length} words extracted
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              icon={<RefreshCw className="w-3.5 h-3.5" />}
              onClick={() => inputRef.current?.click()}
            >
              Replace
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              icon={<Trash2 className="w-3.5 h-3.5" />}
              onClick={() => {
                onChangeText("", { fileName: null, fileSize: undefined });
                setShowPreview(false);
              }}
              aria-label="Remove uploaded file"
            >
              Remove
            </Button>
          </div>
        </div>
      )}

      {error && (
        <p className="text-xs text-red-600 dark:text-red-400 font-medium">
          {error}
        </p>
      )}

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            className="text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            {showPreview ? "Hide extracted / pasted CV text" : "View or paste CV text manually"}
          </button>
          {value && (
            <span className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {value.length.toLocaleString()} characters
            </span>
          )}
        </div>
        {(showPreview || (!fileName && compact)) && (
          <textarea
            value={value}
            onChange={(e) => onChangeText(e.target.value)}
            rows={compact ? 6 : 8}
            placeholder="Extracted text appears here, or paste your CV directly..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-xs font-mono leading-relaxed text-slate-800 dark:text-slate-200 focus:border-brand focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
          />
        )}
      </div>
    </div>
  );
}
