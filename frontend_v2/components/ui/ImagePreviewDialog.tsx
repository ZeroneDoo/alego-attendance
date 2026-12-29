"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { DetailDialog } from "./Modal";

export function ImagePreviewDialog({ src, title, close }: {
  src: string; title: string; close: () => void;
}) {
  const [failed, setFailed] = useState(false);
  return <DetailDialog wide title={title} icon={ImageIcon} close={close}>
    {failed ? <p role="alert">Gambar tidak tersedia atau akses ditolak.</p> :
      <Image unoptimized src={src} alt={title} width={1200} height={900}
        className="h-auto w-full object-contain" onError={() => setFailed(true)} />}
  </DetailDialog>;
}
