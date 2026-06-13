import React, { useState, useEffect } from "react";
import { 
  Users, 
  UserPlus, 
  Search, 
  Filter, 
  Edit2, 
  Trash2, 
  X, 
  Check, 
  AlertCircle, 
  Key, 
  Shield, 
  User as UserIcon,
  Mail,
  Loader2,
  Trash,
  Fingerprint
} from "lucide-react";
import { User } from "../types";

const formatCpfCnpj = (value: string) => {
  const clean = value.replace(/\D/g, "");
  if (clean.length <= 11) {
    // CPF Mask: 999.999.999-99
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
    // CNPJ Mask: 99.999.999/9999-99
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

export const UsersPanel: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Search and Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "cliente" | "administrador">("all");

  // Add Mode / Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [cpfCnpj, setCpfCnpj] = useState("");
  const [role, setRole] = useState<"cliente" | "administrador">("cliente");
  const [submitting, setSubmitting] = useState(false);

  // Edit Mode / Form State
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [editConfirmPassword, setEditConfirmPassword] = useState("");
  const [editCpfCnpj, setEditCpfCnpj] = useState("");
  const [editRole, setEditRole] = useState<"cliente" | "administrador">("cliente");

  // Delete Confirmation State
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  // Fetch all users
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/users");
      const data = await res.json();
      if (data.success) {
        setUsers(data.data);
        setError(null);
      } else {
        setError(data.error || "Falha ao carregar lista de usuários");
      }
    } catch (err) {
      console.error(err);
      setError("Erro de rede ao buscar usuários");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    window.addEventListener("sync_users", fetchUsers);
    return () => {
      window.removeEventListener("sync_users", fetchUsers);
    };
  }, []);

  // Handle message timeouts
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  // Create User
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !cpfCnpj) {
      setError("Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    if (password !== confirmPassword) {
      setError("As senhas informadas não coincidem.");
      return;
    }

    const cleanCpfCnpj = cpfCnpj.replace(/\D/g, "");
    if (cleanCpfCnpj.length !== 11 && cleanCpfCnpj.length !== 14) {
      setError("O CPF deve conter exatamente 11 dígitos ou o CNPJ 14 dígitos.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role, cpfCnpj })
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(`Usuário ${data.data.name} criado com sucesso!`);
        // Reset fields
        setName("");
        setEmail("");
        setPassword("");
        setConfirmPassword("");
        setCpfCnpj("");
        setRole("cliente");
        setShowAddForm(false);
        // Refresh
        fetchUsers();
      } else {
        setError(data.error || "Erro ao criar usuário");
      }
    } catch (err) {
      console.error(err);
      setError("Erro de rede ao cadastrar usuário.");
    } finally {
      setSubmitting(false);
    }
  };

  // Select User for Editing
  const startEdit = (user: User) => {
    setEditingUser(user);
    setEditName(user.name);
    setEditEmail(user.email);
    setEditRole(user.role);
    setEditPassword(""); // Blank in general, only set to change
    setEditConfirmPassword("");
    setEditCpfCnpj(user.cpfCnpj || "");
  };

  // Save User Edit
  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    if (!editName || !editEmail) {
      setError("Por favor, verifique se o nome e o e-mail não estão em branco.");
      return;
    }

    if (editPassword.trim() && editPassword !== editConfirmPassword) {
      setError("As senhas informadas não coincidem para alteração.");
      return;
    }

    if (editCpfCnpj) {
      const cleanCpfCnpj = editCpfCnpj.replace(/\D/g, "");
      if (cleanCpfCnpj.length !== 11 && cleanCpfCnpj.length !== 14) {
        setError("O CPF deve conter exatamente 11 dígitos ou o CNPJ 14 dígitos.");
        return;
      }
    }

    try {
      setSubmitting(true);
      const payload: any = {
        name: editName,
        email: editEmail,
        role: editRole,
        cpfCnpj: editCpfCnpj
      };
      if (editPassword.trim()) {
        payload.password = editPassword;
      }

      const res = await fetch(`/api/users/${editingUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setSuccess(`Usuário atualizado com sucesso!`);
        setEditingUser(null);
        fetchUsers();
      } else {
        setError(data.error || "Erro ao atualizar usuário");
      }
    } catch (err) {
      console.error(err);
      setError("Erro ao salvar alterações do usuário.");
    } finally {
      setSubmitting(false);
    }
  };

  // Delete User
  const handleDeleteUser = async () => {
    if (!userToDelete) return;

    try {
      const res = await fetch(`/api/users/${userToDelete.id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success) {
        setSuccess("Usuário excluído com sucesso.");
        setUserToDelete(null);
        fetchUsers();
      } else {
        setError(data.error || "Erro ao excluir o usuário");
      }
    } catch (err) {
      console.error(err);
      setError("Erro de rede ao excluir usuário.");
    }
  };

  // Filter & Search users list
  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = roleFilter === "all" || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  return (
    <div id="users-panel-container" className="mx-auto w-full max-w-7xl px-8 py-32 animate-fade-in text-[#F5F5F0]">
      {/* Header section with fine editorial styling */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-white/10 pb-8 mb-10">
        <div>
          <div className="inline-flex items-center gap-2 text-[#D4AF37] font-bold text-[10px] tracking-[0.3em] uppercase mb-2">
            <Users className="h-4 w-4" /> Painel de Controle
          </div>
          <h1 className="font-serif italic text-4xl font-light text-white leading-tight">
            Gestão de Usuários
          </h1>
          <p className="text-xs text-[#F5F5F0]/60 uppercase tracking-widest mt-2">
            Administre contas, credenciais de acesso e permissões de clientes e colaboradores.
          </p>
        </div>

        <button
          onClick={() => {
            setShowAddForm(!showAddForm);
            setEditingUser(null);
          }}
          className="flex items-center gap-2 bg-[#D4AF37] text-black px-6 py-3.5 text-xs font-bold uppercase tracking-widest transition-all hover:bg-white hover:shadow-lg cursor-pointer"
        >
          {showAddForm ? (
            <>
              <X className="h-4 w-4" /> Cancelar Cadastro
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" /> Cadastrar Usuário
            </>
          )}
        </button>
      </div>

      {/* Success / Error Banners */}
      {success && (
        <div className="mb-6 flex items-center gap-3 bg-green-500/10 border border-green-500/30 text-green-400 p-4 font-sans text-xs uppercase tracking-wider" id="users-success-banner">
          <Check className="h-4 w-4 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="mb-6 flex items-center gap-3 bg-red-500/10 border border-red-500/30 text-red-400 p-4 font-sans text-xs uppercase tracking-wider" id="users-error-banner">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Form Cadastro de Novo Usuário */}
      {showAddForm && (
        <div className="bg-[#141414] border border-white/10 p-8 mb-10 transition-all duration-300" id="add-user-form-container">
          <h2 className="font-serif italic text-2xl font-light text-white mb-6 border-b border-white/5 pb-3">
            Preencha os dados do novo usuário
          </h2>
          <form onSubmit={handleCreateUser} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400">
                  Nome Completo <span className="text-[#D4AF37]">*</span>
                </label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-3.5 h-4 w-4 text-gray-500" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Roberto Leonel"
                    className="w-full bg-[#1A1A1A] border border-white/15 px-11 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#D4AF37] transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400">
                  E-mail de Acesso <span className="text-[#D4AF37]">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-3.5 h-4 w-4 text-gray-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@exemplo.com.br"
                    className="w-full bg-[#1A1A1A] border border-white/15 px-11 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#D4AF37] transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400">
                  CPF ou CNPJ <span className="text-[#D4AF37]">*</span>
                </label>
                <div className="relative">
                  <Fingerprint className="absolute left-4 top-3.5 h-4 w-4 text-gray-500" />
                  <input
                    type="text"
                    required
                    value={cpfCnpj}
                    onChange={(e) => setCpfCnpj(formatCpfCnpj(e.target.value))}
                    placeholder="000.000.000-00 ou 00.000.000/0000-00"
                    className="w-full bg-[#1A1A1A] border border-white/15 px-11 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#D4AF37] transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400">
                  Perfil de Permissão <span className="text-[#D4AF37]">*</span>
                </label>
                <div className="relative">
                  <Shield className="absolute left-4 top-3.5 h-4 w-4 text-gray-500" />
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as "cliente" | "administrador")}
                    className="w-full bg-[#1A1A1A] border border-white/15 px-11 py-3.5 text-sm text-white focus:outline-none focus:border-[#D4AF37] transition-all appearance-none cursor-pointer"
                  >
                    <option value="cliente">Cliente (Acesso a seus Serviços Ativos)</option>
                    <option value="administrador">Administrador Geral (Acesso Total)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400">
                  Senha Provisória <span className="text-[#D4AF37]">*</span>
                </label>
                <div className="relative">
                  <Key className="absolute left-4 top-3.5 h-4 w-4 text-gray-500" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 4 caracteres"
                    className="w-full bg-[#1A1A1A] border border-white/15 px-11 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#D4AF37] transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400">
                  Confirmar Senha Provisória <span className="text-[#D4AF37]">*</span>
                </label>
                <div className="relative">
                  <Key className="absolute left-4 top-3.5 h-4 w-4 text-gray-500" />
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repita a senha informada"
                    className="w-full bg-[#1A1A1A] border border-white/15 px-11 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#D4AF37] transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-4 border-t border-white/5">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-6 py-3 border border-white/10 text-xs font-bold uppercase tracking-widest hover:bg-white/5 transition-all text-white/70 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3 bg-[#D4AF37] text-black text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-all flex items-center gap-2 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Registrando...
                  </>
                ) : (
                  "Concluir Cadastro"
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search and Filters bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-8" id="users-filters-bar">
        {/* Search input */}
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-3.5 h-4 w-4 text-gray-500" />
          <input
            type="text"
            placeholder="Pesquisar por nome ou e-mail..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#141414] border border-white/10 px-11 py-3.5 text-xs uppercase tracking-wider text-white placeholder-gray-600 focus:outline-none focus:border-[#D4AF37] transition-all"
          />
        </div>

        {/* Filter buttons */}
        <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          <button
            onClick={() => setRoleFilter("all")}
            className={`flex items-center gap-2 px-5 py-3 text-[10px] uppercase tracking-widest font-bold transition-all border ${
              roleFilter === "all"
                ? "bg-[#D4AF37] text-black border-[#D4AF37]"
                : "bg-[#141414] text-gray-400 border-white/10 hover:text-white"
            } cursor-pointer`}
          >
            <Filter className="h-3 w-3" /> Todos ({users.length})
          </button>
          <button
            onClick={() => setRoleFilter("administrador")}
            className={`px-5 py-3 text-[10px] uppercase tracking-widest font-bold transition-all border ${
              roleFilter === "administrador"
                ? "bg-[#D4AF37] text-black border-[#D4AF37]"
                : "bg-[#141414] text-gray-400 border-white/10 hover:text-white"
            } cursor-pointer`}
          >
            Administradores ({users.filter(u => u.role === "administrador").length})
          </button>
          <button
            onClick={() => setRoleFilter("cliente")}
            className={`px-5 py-3 text-[10px] uppercase tracking-widest font-bold transition-all border ${
              roleFilter === "cliente"
                ? "bg-[#D4AF37] text-black border-[#D4AF37]"
                : "bg-[#141414] text-gray-400 border-white/10 hover:text-white"
            } cursor-pointer`}
          >
            Clientes ({users.filter(u => u.role === "cliente").length})
          </button>
        </div>
      </div>

      {/* Main Users List Container */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-[#141414] border border-white/10">
          <Loader2 className="h-8 w-8 text-[#D4AF37] animate-spin mb-4" />
          <p className="text-xs uppercase tracking-widest text-[#F5F5F0]/60">Buscando banco de dados...</p>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-[#141414] border border-white/10 text-center px-6">
          <Users className="h-10 w-10 text-gray-600 mb-4" />
          <h3 className="font-serif italic text-xl font-light text-white mb-2">Nenhum usuário localizado</h3>
          <p className="text-xs uppercase tracking-widest text-gray-500 max-w-sm leading-relaxed">
            Nenhum registro corresponde aos filtros ou termo de pesquisa aplicados atualmente.
          </p>
        </div>
      ) : (
        <>
          {/* Table view for Desktop */}
          <div className="hidden lg:block bg-[#141414] border border-white/10 overflow-hidden" id="desktop-users-table">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-black/40">
                  <th className="px-6 py-4.5 text-[10px] uppercase tracking-widest font-bold text-gray-500">Avatar / ID</th>
                  <th className="px-6 py-4.5 text-[10px] uppercase tracking-widest font-bold text-gray-500">Nome Completo</th>
                  <th className="px-6 py-4.5 text-[10px] uppercase tracking-widest font-bold text-gray-500">E-mail</th>
                  <th className="px-6 py-4.5 text-[10px] uppercase tracking-widest font-bold text-gray-500">Perfil</th>
                  <th className="px-6 py-4.5 text-[10px] uppercase tracking-widest font-bold text-gray-500 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredUsers.map((user) => {
                  const initialLetters = user.name.split(" ").slice(0, 2).map(n => n[0]).join("").toUpperCase();
                  const isAdmin = user.role === "administrador";
                  
                  return (
                    <tr key={user.id} className="hover:bg-white/[0.02] transition-colors">
                      {/* Avatar & ID */}
                      <td className="px-6 py-4 font-mono text-[11px] text-gray-500">
                        <div className="flex items-center gap-3">
                          <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold font-sans text-xs ${
                            isAdmin 
                              ? "bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20" 
                              : "bg-white/5 text-gray-300 border border-white/10"
                          }`}>
                            {initialLetters || "U"}
                          </div>
                          <span>{user.id}</span>
                        </div>
                      </td>

                      {/* Name */}
                      <td className="px-6 py-4">
                        <div className="text-sm font-semibold text-white">{user.name}</div>
                        {user.cpfCnpj && (
                          <div className="text-[10px] text-[#D4AF37] font-mono mt-0.5">CPF/CNPJ: {user.cpfCnpj}</div>
                        )}
                      </td>

                      {/* Email */}
                      <td className="px-6 py-4 text-xs font-mono text-[#F5F5F0]/80">
                        {user.email}
                      </td>

                      {/* Profile Role */}
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 text-[9px] uppercase tracking-wider font-mono font-bold ${
                          isAdmin 
                            ? "bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30" 
                            : "bg-white/5 text-gray-400 border border-white/10"
                        }`}>
                          <Shield className="h-2.5 w-2.5" />
                          {user.role}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => startEdit(user)}
                            title="Editar Usuário"
                            className="bg-white/5 border border-white/10 hover:border-[#D4AF37] hover:text-[#D4AF37] p-2 transition-all cursor-pointer"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => setUserToDelete(user)}
                            title="Excluir Usuário"
                            className="bg-white/5 border border-white/10 hover:border-red-500/40 hover:text-red-400 p-2 transition-all cursor-pointer"
                          >
                            <Trash className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Cards view for Mobile/Tablet */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:hidden" id="mobile-users-cards">
            {filteredUsers.map((user) => {
              const initialLetters = user.name.split(" ").slice(0, 2).map(n => n[0]).join("").toUpperCase();
              const isAdmin = user.role === "administrador";

              return (
                <div key={user.id} className="bg-[#141414] border border-white/10 p-6 flex flex-col justify-between hover:border-[#D4AF37]/40 transition-all">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className={`h-10 w-10 flex-shrink-0 rounded-full flex items-center justify-center font-bold font-sans text-xs ${
                        isAdmin 
                          ? "bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20" 
                          : "bg-white/5 text-gray-300 border border-white/10"
                      }`}>
                        {initialLetters || "U"}
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-white uppercase tracking-wider">{user.name}</h4>
                        <span className="text-[10px] text-gray-500 font-mono">ID: {user.id}</span>
                      </div>
                    </div>

                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[8px] uppercase tracking-wider font-mono font-bold ${
                      isAdmin 
                        ? "bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30" 
                        : "bg-white/5 text-gray-400 border border-white/10"
                    }`}>
                      {user.role}
                    </span>
                  </div>

                  <div className="mt-4 pt-4 border-t border-white/5 flex flex-col gap-1.5">
                    <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">E-mail de Login</span>
                    <span className="text-xs font-mono text-gray-300 truncate">{user.email}</span>
                    {user.cpfCnpj && (
                      <>
                        <span className="text-[10px] uppercase tracking-widest text-[#D4AF37] font-bold mt-2">CPF / CNPJ</span>
                        <span className="text-xs font-mono text-gray-300">{user.cpfCnpj}</span>
                      </>
                    )}
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/5 flex gap-3">
                    <button
                      onClick={() => startEdit(user)}
                      className="flex-1 flex items-center justify-center gap-2 bg-white/5 border border-white/10 hover:border-[#D4AF37] p-2.5 text-xs text-gray-300 transition-all hover:text-[#D4AF37] cursor-pointer"
                    >
                      <Edit2 className="h-3.5 w-3.5" /> Editar
                    </button>
                    <button
                      onClick={() => setUserToDelete(user)}
                      className="flex-1 flex items-center justify-center gap-2 bg-white/5 border border-white/10 hover:border-red-500/40 p-2.5 text-xs text-gray-300 transition-all hover:text-red-400 cursor-pointer"
                    >
                      <Trash className="h-3.5 w-3.5" /> Excluir
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Editing Dialog Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6 backdrop-blur-sm" id="edit-user-modal">
          <div className="w-full max-w-lg bg-[#141414] border border-white/15 p-8 relative animate-fade-in">
            <button
              onClick={() => setEditingUser(null)}
              className="absolute top-6 right-6 text-gray-500 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="inline-flex items-center gap-2 text-[#D4AF37] font-bold text-[9px] tracking-[0.25em] uppercase mb-1">
              Editar Usuário
            </div>
            <h3 className="font-serif italic text-2xl font-light text-white mb-6">
              Alterar Informações de Conta
            </h3>

            <form onSubmit={handleUpdateUser} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400">
                  Nome Completo
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-[#1A1A1A] border border-white/15 px-4 py-3 text-sm text-white focus:outline-none focus:border-[#D4AF37] transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400">
                  Endereço de E-mail
                </label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full bg-[#1A1A1A] border border-white/15 px-4 py-3 text-sm text-white focus:outline-none focus:border-[#D4AF37] transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400">
                  CPF ou CNPJ
                </label>
                <input
                  type="text"
                  required
                  value={editCpfCnpj}
                  onChange={(e) => setEditCpfCnpj(formatCpfCnpj(e.target.value))}
                  placeholder="000.000.000-00 ou 00.000.000/0000-00"
                  className="w-full bg-[#1A1A1A] border border-white/15 px-4 py-3 text-sm text-white focus:outline-none focus:border-[#D4AF37] transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400">
                  Nova Senha (deixe vazio para não alterar)
                </label>
                <input
                  type="password"
                  value={editPassword}
                  placeholder="Preencha apenas para mudar a senha"
                  onChange={(e) => setEditPassword(e.target.value)}
                  className="w-full bg-[#1A1A1A] border border-white/15 px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#D4AF37] transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400">
                  Confirmar Nova Senha
                </label>
                <input
                  type="password"
                  value={editConfirmPassword}
                  placeholder="Confirme a nova senha de alteração"
                  onChange={(e) => setEditConfirmPassword(e.target.value)}
                  className="w-full bg-[#1A1A1A] border border-white/15 px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#D4AF37] transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400">
                  Perfil de Permissão
                </label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as "cliente" | "administrador")}
                  className="w-full bg-[#1A1A1A] border border-white/15 px-4 py-3 text-sm text-white focus:outline-none focus:border-[#D4AF37] transition-all cursor-pointer"
                >
                  <option value="cliente">Cliente (Acesso a seus Serviços Ativos)</option>
                  <option value="administrador">Administrador Geral (Acesso Total)</option>
                </select>
              </div>

              <div className="flex gap-4 pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="flex-1 py-3 border border-white/10 text-xs font-bold uppercase tracking-widest hover:bg-white/5 transition-all text-white/70 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 bg-[#D4AF37] text-black text-xs font-bold uppercase tracking-widest hover:bg-white transition-all cursor-pointer"
                >
                  {submitting ? "Salvando..." : "Salvar Alterações"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6 backdrop-blur-sm" id="delete-user-modal">
          <div className="w-full max-w-sm bg-[#141414] border border-white/15 p-8 relative animate-fade-in">
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 border border-red-500/30 text-red-500 mb-4">
                <Trash2 className="h-6 w-6" />
              </div>
              
              <h3 className="font-serif italic text-2xl font-light text-white mb-2">
                Excluir Usuário?
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed max-w-xs mx-auto mb-6">
                Tem certeza que deseja excluir permanentemente o usuário <strong className="text-white">{userToDelete.name}</strong> (<span className="font-mono text-[11px]">{userToDelete.email}</span>)? Esta ação não poderá ser desfeita.
              </p>

              <div className="flex gap-4">
                <button
                  onClick={() => setUserToDelete(null)}
                  className="flex-1 py-3 border border-white/10 text-xs font-bold uppercase tracking-widest hover:bg-white/5 transition-all text-white/70 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleDeleteUser}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-widest transition-all cursor-pointer"
                >
                  Confirmo Exclusão
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
