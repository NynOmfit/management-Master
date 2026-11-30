"use client";

import type { PutBlobResult } from "@vercel/blob";
import { useState, useRef } from "react";

export default function AvatarUploadPage() {
  const inputFileRef = useRef<HTMLInputElement>(null);
  const [blob, setBlob] = useState<PutBlobResult | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-4 py-8">
      <div className="rounded-2xl border border-sand bg-linen p-6 shadow-lift">
        <h1 className="mb-4 text-3xl font-serif font-bold text-forest">Upload Your Avatar</h1>

        <form
          className="space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            setError(null);

            if (!inputFileRef.current?.files || inputFileRef.current.files.length === 0) {
              setError("No file selected");
              return;
            }

            const file = inputFileRef.current.files[0];
            setUploading(true);

            try {
              const response = await fetch(`/api/avatar/upload?filename=${encodeURIComponent(file.name)}`, {
                method: "POST",
                body: file,
              });

              if (!response.ok) {
                const text = await response.text();
                throw new Error(text || "Upload failed");
              }

              const newBlob = (await response.json()) as PutBlobResult;
              setBlob(newBlob);
            } catch (err: unknown) {
              const msg = err instanceof Error ? err.message : "Upload error";
              setError(msg);
            } finally {
              setUploading(false);
            }
          }}
        >
          <div className="space-y-2">
            <input
              name="file"
              ref={inputFileRef}
              type="file"
              accept="image/jpeg, image/png, image/webp"
              required
              className="block w-full text-base text-walnut file:mr-4 file:rounded-xl file:border-0 file:bg-forest file:px-4 file:py-2.5 file:text-base file:font-semibold file:text-linen hover:file:bg-forest-dark file:cursor-pointer"
            />
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-forest px-4 text-lg font-semibold text-linen shadow-card transition-all duration-150 hover:bg-forest-dark disabled:opacity-60"
          >
            {uploading ? "Uploading..." : "Upload"}
          </button>
        </form>

        {error && (
          <p className="mt-3 rounded-xl border border-rust/30 bg-rust-tint p-3 text-base text-rust">
            {error}
          </p>
        )}

        {blob && (
          <div className="mt-4 rounded-xl border border-forest/30 bg-forest-tint p-4 text-forest">
            <p className="font-semibold mb-2">Upload successful!</p>
            <a
              href={`/api/avatar/view?pathname=${encodeURIComponent(blob.pathname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold underline underline-offset-4 hover:text-forest-dark"
            >
              View file →
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
