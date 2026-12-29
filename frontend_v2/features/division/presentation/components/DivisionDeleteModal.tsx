
"use client";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { Division } from "../../data/types/division.type";

interface DivisionDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  division: Division | null;
  isDeleting?: boolean;
  deleteError?: string | null;
}

export default function DivisionDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  division,
  isDeleting = false,
  deleteError = null,
}: DivisionDeleteModalProps) {
  if (!isOpen || !division) return null;

  return <ConfirmDialog title="Hapus divisi?" action="Hapus divisi"
    description={"Hapus divisi "+division.name+"? Tindakan ini tidak dapat dibatalkan."}
    busy={isDeleting} confirm={onConfirm} close={onClose}>
    {deleteError && <p role="alert" className="text-sm text-destructive">{deleteError}</p>}
  </ConfirmDialog>;
}
