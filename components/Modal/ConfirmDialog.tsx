import React from "react";
import Button from "../UI/Button";
import { AlertTriangle, Trash2 } from "lucide-react";

interface ConfirmDialogProps {
  isOpen: boolean;
  title?: string;
  message?: string;
  itemName?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isConfirming?: boolean;
  isHardDelete?: boolean;
  type?: "danger" | "warning";
}

export default function ConfirmDialog({
  isOpen,
  title = "Confirmation de suppression",
  message,
  itemName,
  onConfirm,
  onCancel,
  isConfirming = false,
  isHardDelete = false,
  type = "danger",
}: ConfirmDialogProps) {
  if (!isOpen) return null;

  const defaultMessage = isHardDelete 
    ? "Cette action est irréversible." 
    : "L'élément sera déplacé dans la corbeille.";
  
  const finalMessage = message !== undefined ? message : defaultMessage;

  return (
    <div className="modal-overlay" style={{ zIndex: 10000 }}>
      <div 
        className="modal-card" 
        style={{ 
          maxWidth: "420px", 
          textAlign: "center",
          animation: "dialogScale 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards"
        }}
      >
        <div style={{ padding: "32px 24px 24px", display: "flex", flexDirection: "column", gap: "16px", alignItems: "center" }}>
          
          <div style={{ 
            width: "56px", 
            height: "56px", 
            borderRadius: "50%", 
            background: type === "danger" ? "var(--danger-bg)" : "var(--warning-bg)", 
            color: type === "danger" ? "var(--danger)" : "var(--warning)",
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center",
            marginBottom: "8px"
          }}>
            {type === "danger" ? <Trash2 size={28} /> : <AlertTriangle size={28} />}
          </div>

          <h3 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 600 }}>{title}</h3>
          
          <div style={{ color: "var(--text-muted)", fontSize: "0.95rem", lineHeight: 1.5 }}>
            {itemName ? (
              <>Vous êtes sur le point de supprimer <strong>« {itemName} »</strong>. {finalMessage}</>
            ) : (
              finalMessage
            )}
          </div>
        </div>

        <div style={{ 
          display: "flex", 
          gap: "12px", 
          padding: "20px 24px", 
          background: "var(--background)",
          borderTop: "1px solid var(--border)",
          borderBottomLeftRadius: "var(--radius-lg)",
          borderBottomRightRadius: "var(--radius-lg)"
        }}>
          <Button 
            variant="secondary" 
            onClick={onCancel} 
            disabled={isConfirming}
            style={{ flex: 1 }}
          >
            Annuler
          </Button>
          <Button 
            variant={type === "danger" ? "danger" : "primary"} 
            onClick={onConfirm} 
            isLoading={isConfirming}
            style={{ flex: 1 }}
          >
            {type === "danger" ? "Supprimer" : "Confirmer"}
          </Button>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes dialogScale {
          from { opacity: 0; transform: scale(0.95) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}} />
    </div>
  );
}
