"use client";

import { UploadButton } from "@uploadthing/react";
import type { OurFileRouter } from "@/app/api/uploadthing/core";

interface UploadImageFieldProps {
  onUploaded: (url: string) => void;
}

export function UploadImageField({ onUploaded }: UploadImageFieldProps) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">Images produit</label>
      <UploadButton<OurFileRouter>
        endpoint="productImage"
        onClientUploadComplete={(res) => {
          if (res?.length) {
            onUploaded(res[0].url);
          }
        }}
        onUploadError={(error) => {
          console.error(error);
          alert("Échec de l'upload");
        }}
      />
    </div>
  );
}
