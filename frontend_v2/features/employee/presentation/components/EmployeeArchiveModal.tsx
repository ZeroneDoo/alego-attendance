"use client";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { Employee } from "../../data/types/employee.type";

interface EmployeeArchiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  employee: Employee | null;
  isArchiving?: boolean;
  archiveError?: string | null;
}

export default function EmployeeArchiveModal({
  isOpen,
  onClose,
  onConfirm,
  employee,
  isArchiving = false,
  archiveError = null,
}: EmployeeArchiveModalProps) {
  if (!isOpen || !employee) return null;

  const action = employee.archived_at ? "Pulihkan" : "Arsipkan";
  return <ConfirmDialog title={action+" profil?"} action={action} destructive={!employee.archived_at}
    description={action+" profil "+employee.user.name+"? Riwayat dan status akun tetap tersimpan."}
    busy={isArchiving} confirm={onConfirm} close={onClose}>
    {archiveError && <p role="alert" className="text-sm text-destructive">{archiveError}</p>}
  </ConfirmDialog>;
}
