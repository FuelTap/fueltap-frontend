"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Video, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { submitLiveness } from "@/lib/server/kyc";
import { useAuth } from "@/context/AuthProvider";

const MAX_VIDEO_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = [
  "video/mp4",
  "video/quicktime",
  "video/x-msvideo",
  "video/webm",
];

export default function KycLivenessForm() {
  const router = useRouter();
  const { setUser } = useAuth();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileChange(selected: File | null) {
    if (!selected) return;

    if (selected.type && !ALLOWED_TYPES.includes(selected.type)) {
      toast.add({
        type: "error",
        description: "Please upload an MP4, MOV, AVI, or WebM video.",
      });
      return;
    }

    if (selected.size > MAX_VIDEO_SIZE) {
      toast.add({
        type: "error",
        description: "Video must be 5 MB or smaller.",
      });
      return;
    }

    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file || submitting) return;

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("video", file);

      const res = await submitLiveness(formData);
      if (!res?.success || res.status !== "success") {
        toast.add({
          type: "error",
          title: "Liveness check failed",
          description: res?.message || "Please try uploading again.",
        });
        setSubmitting(false);
        return;
      }

      setUser((prev) =>
        prev
          ? {
              ...prev,
              kyc: {
                ...prev.kyc,
                overallKycStatus:
                  prev.kyc.overallKycStatus === "not submitted"
                    ? "in-progress"
                    : prev.kyc.overallKycStatus,
              },
            }
          : prev,
      );

      toast.add({
        type: "success",
        title: "Liveness video submitted",
        description:
          res.message || "Your KYC submission is now under review.",
      });
      router.push("/user/dashboard");
    } catch {
      toast.add({
        type: "error",
        description: "An unexpected error occurred while uploading.",
      });
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-6">
      <input
        ref={inputRef}
        type="file"
        accept="video/mp4,video/quicktime,video/x-msvideo,video/webm"
        capture="user"
        className="hidden"
        onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
      />

      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-gray-300 bg-gray-100 p-6 text-center transition-colors hover:border-primary"
      >
        {previewUrl ? (
          <video
            src={previewUrl}
            controls
            className="max-h-64 w-full rounded-xl bg-black"
          />
        ) : (
          <>
            <span className="flex size-12 items-center justify-center rounded-full bg-green-100 text-green-600">
              <Video size={24} />
            </span>
            <div className="space-y-1">
              <p className="text-sm font-medium text-black md:text-base">
                Record or upload a short liveness video
              </p>
              <p className="text-xs text-grey-800 md:text-sm">
                MP4, MOV, AVI, or WebM up to 5 MB
              </p>
            </div>
          </>
        )}

        <span className="inline-flex items-center gap-2 text-xs font-medium text-primary md:text-sm">
          <UploadCloud size={16} />
          {file ? `Selected: ${file.name}` : "Choose video file"}
        </span>
      </div>

      <Button
        type="submit"
        size="full"
        disabled={!file || submitting}
        className="w-full"
      >
        {submitting && <Loader2 className="mr-2 size-4 animate-spin" />}
        {submitting ? "Uploading video..." : "Submit Liveness Video"}
      </Button>
    </form>
  );
}
