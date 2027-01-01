import { useState, useEffect } from "react";
import {
  Users, Plus, Edit, Trash2, X, Check, Eye, EyeOff,
  Shield, Key, Search, RefreshCw, UserCheck, Crown,
  Mail, Phone, Lock, AlertCircle
} from "lucide-react";
import { useApp } from "@/contexts/AppContext";
import { STORAGE_KEYS, USER_ROLES } from "@/constants";
import { toast } from "sonner";

interface PlatformUser {
  id: string;
  fullNameAr: string;
  fullNameEn: string;
  username: string;
  email: string;
  phone?: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  password?: string;
}

const ROLE_COLORS: Record<string, string> = {
  platform_owner: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  president: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  admin: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  researcher: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400",
  inventor: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  member: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  trainer: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  judge: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  committee_head: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
  guest: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
};

const EMPTY_FORM = {
  fullNameAr: "", fullNameEn: "", username: "",
  email: "", phone: "", role: "admin", isActive: true, password: "",
};

function getUsers(): PlatformUser[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.USERS);
    if (stored) return JSON.parse(stored);
    return [];
  } catch { return []; }
}

function saveUsers(users: PlatformUser[]) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  window.dispatchEvent(new Event("brains_data_changed"));
}

export default function UserManagement() {
  const { t, language, currentUser } = useApp();
  const [users, setUsers] = useState<PlatformUser[]>(getUsers);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<PlatformUser | null>(null);
  const [form, setForm] = useState<typeof EMPTY_FORM & { password: string }>(EMPTY_FORM as any);
  const [showPassword, setShowPassword] = useState(false);
  const [viewItem, setViewItem] = useState<PlatformUser | null>(null);

  useEffect(() => { setUsers(getUsers()); }, []);

  const isOwner = currentUser?.role === "platform_owner";

  const filtered = users.filter(u => {
    const name = `${u.fullNameAr} ${u.fullNameEn} ${u.email} ${u.username}`.toLowerCase();
    return name.includes(search.toLowerCase()) &&
      (filterRole === "all" || u.role === filterRole);
  });

  const openAdd = () => {
    setEditItem(null);
    setForm({ ...EMPTY_FORM } as any);
    setShowPassword(false);
    setShowForm(true);
  };

  const openEdit = (u: PlatformUser) => {
    setEditItem(u);
    setForm({ ...u, password: "" } as any);
    setShowPassword(false);
    setShowForm(true);
  };

  const handleSave = () => {
    if (!form.fullNameAr?.trim() || !form.email?.trim()) {
      toast.error(t("يرجى تعبئة الاسم والبريد الإلكتروني", "Please fill in name and email"));
      return;
    }
    if (!editItem && !form.password?.trim()) {
      toast.error(t("كلمة المرور مطلوبة للمستخدم الجديد", "Password is required for new user"));
      return;
    }
    // Check email uniqueness
    const existing = users.find(u => u.email === form.email && u.id !== editItem?.id);
    if (existing) {
      toast.error(t("البريد الإلكتروني مستخدم بالفعل", "Email already in use"));
      return;
    }

    const all = [...users];
    if (editItem) {
      const idx = all.findIndex(u => u.id === editItem.id);
      if (idx >= 0) {
        const updated = {
          ...editItem,
          fullNameAr: form.fullNameAr,
          fullNameEn: form.fullNameEn || form.fullNameAr,
          username: form.username || form.email.split("@")[0],
          email: form.email,
          phone: form.phone,
          role: form.role,
          isActive: form.isActive,
          // Only update password if a new one was entered
          ...(form.password?.trim() ? { password: btoa(form.password.trim()) } : {}),
        };
        all[idx] = updated;
      }
    } else {
      const newUser: PlatformUser = {
        id: `user_${Date.now()}`,
        fullNameAr: form.fullNameAr,
        fullNameEn: form.fullNameEn || form.fullNameAr,
        username: form.username || form.email.split("@")[0],
        email: form.email,
        phone: form.phone,
        role: form.role,
        isActive: form.isActive !== false,
        createdAt: new Date().toISOString(),
        password: btoa(form.password.trim()),
      };
      all.unshift(newUser);
    }
    saveUsers(all);
    setUsers(all);
    setShowForm(false);
    toast.success(editItem ? t("تم تحديث المستخدم", "User updated") : t("تم إضافة المستخدم", "User added"));
  };

  const handleDelete = (id: string) => {
    const user = users.find(u => u.id === id);
    if (user?.role === "platform_owner") {
      toast.error(t("لا يمكن حذف مالك المنصة", "Cannot delete platform owner"));
      return;
    }
    if (!confirm(t("هل تريد حذف هذا المستخدم؟", "Delete this user?"))) return;
    const updated = users.filter(u => u.id !== id);
    saveUsers(updated);
    setUsers(updated);
    toast.success(t("تم حذف المستخدم", "User deleted"));
  };

  const toggleActive = (id: string) => {
    const user = users.find(u => u.id === id);
    if (user?.role === "platform_owner") return;
    const updated = users.map(u => u.id === id ? { ...u, isActive: !u.isActive } : u);
    saveUsers(updated);
    setUsers(updated);
    toast.success(t("تم تحديث حالة المستخدم", "User status updated"));
  };

  const resetPassword = (id: string) => {
    const newPass = prompt(t("أدخل كلمة المرور الجديدة:", "Enter new password:"));
    if (!newPass || newPass.trim().length < 6) {
      toast.error(t("كلمة المرور يجب أن تكون 6 أحرف على الأقل", "Password must be at least 6 characters"));
      return;
    }
    const updated = users.map(u => u.id === id ? { ...u, password: btoa(newPass.trim()) } : u);
    saveUsers(updated);
    setUsers(updated);
    toast.success(t("تم تغيير كلمة المرور", "Password changed"));
  };

  const stats = {
    total: users.length,
    active: users.filter(u => u.isActive).length,
    admins: users.filter(u => ["platform_owner", "president", "admin"].includes(u.role)).length,
    inactive: users.filter(u => !u.isActive).length,
  };

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="page-header flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="section-title flex items-center gap-2">
            <Shield className="w-6 h-6 text-primary" />
            {t("إدارة المستخدمين والأدوار", "User & Role Management")}
          </h1>
          <p className="section-subtitle">
            {t("إدارة حسابات المستخدمين وصلاحياتهم", "Manage user accounts and their permissions")}
          </p>
        </div>
        {isOwner && (
          <button onClick={openAdd} className="btn-primary gap-2 text-sm py-2 sm:ms-auto">
            <Plus className="w-4 h-4" />{t("مستخدم جديد", "New User")}
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: Users, label: t("الإجمالي", "Total"), value: stats.total, color: "text-blue-500", bg: "bg-blue-500/10" },
          { icon: UserCheck, label: t("نشطون", "Active"), value: stats.active, color: "text-emerald-500", bg: "bg-emerald-500/10" },
          { icon: Crown, label: t("المديرون", "Admins"), value: stats.admins, color: "text-amber-500", bg: "bg-amber-500/10" },
          { icon: AlertCircle, label: t("معطلون", "Inactive"), value: stats.inactive, color: "text-red-500", bg: "bg-red-500/10" },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`w-11 h-11 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>
              <s.icon className={`w-5 h-5 ${s.color}`} />
            </div>
            <p className="text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder={t("بحث بالاسم أو البريد أو اسم المستخدم...", "Search by name, email or username...")}
            value={search} onChange={e => setSearch(e.target.value)} className="form-input ps-9 py-2.5 text-sm" />
        </div>
        <select value={filterRole} onChange={e => setFilterRole(e.target.value)} className="form-input py-2.5 text-sm w-full sm:w-44">
          <option value="all">{t("جميع الأدوار", "All Roles")}</option>
          {Object.entries(USER_ROLES).map(([k, v]) => (
            <option key={k} value={k}>{t(v.ar, v.en)}</option>
          ))}
        </select>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>{t("المستخدم", "User")}</th>
                <th>{t("اسم المستخدم", "Username")}</th>
                <th>{t("الدور", "Role")}</th>
                <th>{t("الحالة", "Status")}</th>
                <th>{t("تاريخ الإنشاء", "Created")}</th>
                <th>{t("إجراءات", "Actions")}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(user => {
                const roleConfig = USER_ROLES[user.role as keyof typeof USER_ROLES];
                const isCurrentUser = currentUser?.id === user.id;
                const isOwnerAcc = user.role === "platform_owner";
                return (
                  <tr key={user.id} className={isCurrentUser ? "bg-primary/3" : ""}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0 ${isOwnerAcc ? "bg-gradient-to-br from-amber-400 to-orange-500" : "gradient-primary"}`}>
                          {user.fullNameAr?.charAt(0) || user.email?.charAt(0) || "U"}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-foreground">
                            {language === "ar" ? user.fullNameAr : (user.fullNameEn || user.fullNameAr)}
                            {isCurrentUser && <span className="ms-1 text-xs text-primary">({t("أنت", "You")})</span>}
                          </p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                          {user.phone && <p className="text-[10px] text-muted-foreground">{user.phone}</p>}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="text-sm font-mono text-foreground">@{user.username || user.email.split("@")[0]}</span>
                    </td>
                    <td>
                      {roleConfig && (
                        <span className={`badge text-[10px] ${ROLE_COLORS[user.role] || "bg-gray-100 text-gray-600"}`}>
                          {t(roleConfig.ar, roleConfig.en)}
                        </span>
                      )}
                    </td>
                    <td>
                      {user.isActive
                        ? <span className="badge status-active text-[10px]">{t("نشط", "Active")}</span>
                        : <span className="badge status-inactive text-[10px]">{t("معطل", "Inactive")}</span>
                      }
                    </td>
                    <td>
                      <span className="text-xs text-muted-foreground">
                        {new Date(user.createdAt).toLocaleDateString(language === "ar" ? "ar-BH" : "en-BH")}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        {isOwner && !isOwnerAcc && (
                          <>
                            <button onClick={() => toggleActive(user.id)}
                              className={`p-1.5 rounded-lg text-xs transition-colors ${user.isActive ? "hover:bg-amber-500/10 text-amber-600" : "hover:bg-emerald-500/10 text-emerald-600"}`}
                              title={user.isActive ? t("تعطيل", "Deactivate") : t("تفعيل", "Activate")}>
                              <UserCheck className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => resetPassword(user.id)}
                              className="p-1.5 rounded-lg hover:bg-blue-500/10 text-blue-600 transition-colors"
                              title={t("تغيير كلمة المرور", "Reset Password")}>
                              <Key className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => openEdit(user)}
                              className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary transition-colors">
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => handleDelete(user.id)}
                              className="p-1.5 rounded-lg hover:bg-red-500/10 text-muted-foreground hover:text-red-500 transition-colors">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                        {isOwnerAcc && (
                          <span className="badge bg-amber-500/10 text-amber-600 text-[10px]">
                            <Crown className="w-3 h-3 inline me-0.5" />{t("المالك", "Owner")}
                          </span>
                        )}
                        {!isOwner && !isOwnerAcc && isCurrentUser && (
                          <button onClick={() => openEdit(user)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary">
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Users className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p className="text-sm">{t("لا توجد نتائج", "No results found")}</p>
          </div>
        )}
        <div className="px-4 py-3 border-t border-border">
          <p className="text-xs text-muted-foreground">
            {t(`${filtered.length} مستخدم`, `${filtered.length} users`)}
          </p>
        </div>
      </div>

      {/* Add/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card rounded-2xl border border-border p-6 w-full max-w-lg shadow-2xl my-4 animate-slide-in">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-foreground text-lg">
                {editItem ? t("تعديل المستخدم", "Edit User") : t("مستخدم جديد", "New User")}
              </h3>
              <button onClick={() => setShowForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
            </div>
            <div className="space-y-3 max-h-[70vh] overflow-y-auto pe-1">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">{t("الاسم بالعربية", "Arabic Name")} *</label>
                  <input dir="rtl" type="text" value={form.fullNameAr || ""} onChange={e => setForm(f => ({ ...f, fullNameAr: e.target.value }))} className="form-input text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">{t("الاسم بالإنجليزية", "English Name")}</label>
                  <input dir="ltr" type="text" value={form.fullNameEn || ""} onChange={e => setForm(f => ({ ...f, fullNameEn: e.target.value }))} className="form-input text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">{t("اسم المستخدم", "Username")}</label>
                  <input dir="ltr" type="text" value={form.username || ""} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} className="form-input text-sm" placeholder="@username" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">{t("رقم الهاتف", "Phone")}</label>
                  <input dir="ltr" type="tel" value={form.phone || ""} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="form-input text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">{t("البريد الإلكتروني", "Email")} *</label>
                <div className="relative">
                  <Mail className="absolute start-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <input dir="ltr" type="email" value={form.email || ""} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} className="form-input text-sm ps-9" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">{t("الدور", "Role")}</label>
                  <select value={form.role || "admin"} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} className="form-input text-sm">
                    {Object.entries(USER_ROLES).filter(([k]) => k !== "platform_owner").map(([k, v]) => (
                      <option key={k} value={k}>{t(v.ar, v.en)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">{t("الحالة", "Status")}</label>
                  <select value={form.isActive ? "active" : "inactive"} onChange={e => setForm(f => ({ ...f, isActive: e.target.value === "active" }))} className="form-input text-sm">
                    <option value="active">{t("نشط", "Active")}</option>
                    <option value="inactive">{t("معطل", "Inactive")}</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  {editItem ? t("كلمة المرور الجديدة (اتركها فارغة للإبقاء)", "New Password (leave blank to keep)") : t("كلمة المرور", "Password")} {!editItem && "*"}
                </label>
                <div className="relative">
                  <Lock className="absolute start-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <input dir="ltr" type={showPassword ? "text" : "password"} value={form.password || ""} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} className="form-input text-sm ps-9 pe-9" placeholder={editItem ? "••••••••" : t("6+ أحرف على الأقل", "6+ characters")} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowForm(false)} className="btn-outline flex-1">{t("إلغاء", "Cancel")}</button>
              <button onClick={handleSave} className="btn-primary flex-1 gap-2">
                <Check className="w-4 h-4" />
                {editItem ? t("تحديث", "Update") : t("إضافة", "Add")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
