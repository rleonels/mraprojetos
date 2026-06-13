import React, { useState } from "react";
import { X, ShieldAlert, Sparkles, Key, Lock, Eye, EyeOff, User as UserIcon, Mail } from "lucide-react";
import { User } from "../types";

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
}

const formatCpfCnpj = (value: string) => {
  const clean = value.replace(/\D/g, "");
  if (clean.length <= 11) {
    let masked = clean;
    if (clean.length > 9) {
      masked = clean.replace(/^(\d{3})(\d{3})(\d{3})(\d{1,2})$/, "$1.$2.$3-$4");
    } else if (clean.length > 6) {
      masked = clean.replace(/^(\d{3})(\d{3})(\d{1,3})$/, "$1.$2.$3");
    } else if (clean.length > 3) {
      masked = clean.replace(/^(\d{3})(\d{1,3})$/, "$1.$2");
    }
    return masked;
  } else {
    const limited = clean.slice(0, 14);
    let masked = limited;
    if (limited.length > 12) {
      masked = limited.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{1,2})$/, "$1.$2.$3/$4-$5");
    } else if (limited.length > 8) {
      masked = limited.replace(/^(\d{2})(\d{3})(\d{3})(\d{1,4})$/, "$1.$2.$3/$4");
    } else if (limited.length > 5) {
      masked = limited.replace(/^(\d{2})(\d{3})(\d{1,3})$/, "$1.$2.$3");
    } else {
      masked = limited.replace(/^(\d{2})(\d{1,3})$/, "$1.$2");
    }
    return masked;
  }
};

export const UserProfileModal: React.FC<UserProfileModalProps> = ({ isOpen, onClose, currentUser }) => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  if (!isOpen || !currentUser) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!currentPassword) {
      setError("Você precisa informar a sua senha atual para realizar alterações.");
      return;
    }

    if (newPassword && newPassword !== confirmNewPassword) {
      setError("A nova senha e a confirmação de nova senha não coincidem.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/profile/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          currentPassword,
          newPassword: newPassword || undefined
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Ocorreu um erro ao atualizar os dados.");
      }

      setSuccessMsg(result.message || "Dados atualizados com sucesso!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err: any) {
      setError(err.message || "Erro de conexão com o servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      id="user-profile-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md"
    >
      <div 
        className="relative w-full max-w-lg overflow-hidden rounded-none border border-white/10 bg-[#0F0F0F] text-left shadow-2xl p-8"
        id="user-profile-modal-box"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-6 top-6 rounded-none bg-black/60 p-2 text-[#F5F5F0]/60 hover:text-white border border-white/10 transition-colors"
          aria-label="Close"
          id="close-profile-modal-btn"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header Branding */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text-[#D4AF37] font-bold text-[9px] tracking-[0.3em] uppercase mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            Minha Conta MR Elite
          </div>
          <h3 className="font-serif italic text-2xl font-light text-white">
            Dados do Usuário Ativo
          </h3>
          <p className="text-[11px] text-[#F5F5F0]/50 tracking-wider uppercase mt-1">
            Espaço pessoal para visualização cadastral e alteração de senha
          </p>
        </div>

        {/* Info Alert areas */}
        {error && (
          <div className="mb-4 rounded-none bg-red-950/30 border border-red-500/20 p-3 text-red-300 text-[10px] uppercase tracking-wider flex items-start gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0 text-red-300" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 rounded-none bg-emerald-950/35 border border-emerald-500/20 p-3 text-emerald-300 text-[10px] uppercase tracking-wider">
            {successMsg}
          </div>
        )}

        {/* User Details Grid (Read-Only fields, CPF/CNPJ cannot be altered) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 p-4 bg-white/5 border border-white/5">
          <div>
            <span className="block text-[8px] font-bold text-gray-500 uppercase tracking-widest mb-1">Nome Completo</span>
            <span className="text-xs font-semibold text-white tracking-wide block truncate">{currentUser.name}</span>
          </div>
          
          <div>
            <span className="block text-[8px] font-bold text-gray-500 uppercase tracking-widest mb-1">Endereço de E-mail</span>
            <span className="text-xs font-semibold text-white tracking-wide block truncate">{currentUser.email}</span>
          </div>

          <div>
            <span className="block text-[8px] font-bold text-gray-500 uppercase tracking-widest mb-1">Perfil Corporativo</span>
            <span className="text-[10px] font-mono font-bold text-[#D4AF37] uppercase tracking-wider block">
              {currentUser.role === "administrador" ? "Administrador MR" : "Cliente / Comprador"}
            </span>
          </div>

          <div>
            <span className="block text-[8px] font-bold text-[#D4AF37] uppercase tracking-widest mb-1">CPF / CNPJ (Inalterável)</span>
            <span className="text-xs font-mono font-semibold text-gray-300 block">
              {currentUser.cpfCnpj ? formatCpfCnpj(currentUser.cpfCnpj) : "Nenhum cadastrado"}
            </span>
          </div>
        </div>

        {/* Password change form */}
        <form onSubmit={handleSubmit} className="space-y-4" id="profile-password-form">
          <div className="border-t border-white/10 pt-4">
            <h4 className="text-[10px] uppercase font-bold tracking-widest text-white mb-3">
              Criar Nova Senha
            </h4>
            
            <div className="space-y-3">
              {/* CURRENT PASSWORD (required) */}
              <div>
                <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-[0.22em] mb-1.5">
                  Sua Senha Atual <span className="text-[#D4AF37]">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPwd ? "text" : "password"}
                    placeholder="Informe sua senha atual para confirmar"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full rounded-none bg-[#1A1A1A] border border-white/10 py-3 pl-10 pr-10 text-xs font-semibold tracking-wider text-white placeholder-gray-600 outline-none focus:border-[#D4AF37] transition-all"
                    required
                  />
                  <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-500" />
                  <button
                    type="button"
                    onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                  >
                    {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* NEW PASSWORD */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-[0.22em] mb-1.5">
                    Nova Senha
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      placeholder="Nova senha"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full rounded-none bg-[#1A1A1A] border border-white/10 py-3 pl-10 pr-4 text-xs font-semibold tracking-wider text-white placeholder-gray-600 outline-none focus:border-[#D4AF37] transition-all"
                    />
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-500" />
                  </div>
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-[0.22em] mb-1.5">
                    Confirmar Nova Senha
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      placeholder="Repita nova senha"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      className="w-full rounded-none bg-[#1A1A1A] border border-white/10 py-3 pl-10 pr-4 text-xs font-semibold tracking-wider text-white placeholder-gray-600 outline-none focus:border-[#D4AF37] transition-all"
                    />
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-500" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-4 border-t border-white/5">
            <button
              type="button"
              onClick={onClose}
              className="w-1/2 rounded-none bg-transparent hover:bg-white/5 border border-white/15 py-3 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-[#F5F5F0]/60 hover:text-white transition-all duration-300"
            >
              Fechar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-1/2 rounded-none bg-[#D4AF37] py-3 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-black hover:bg-white transition-all duration-300 disabled:opacity-40"
            >
              {loading ? "Processando..." : "Salvar Nova Senha"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
