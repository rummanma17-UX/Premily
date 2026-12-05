"use client";

import { apiFetch } from "@/lib/api";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Bell,
  Check,
  ChevronRight,
  ClipboardList,
  KeyRound,
  LoaderCircle,
  LogOut,
  MapPin,
  MonitorSmartphone,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

type Address = {
  id: string;
  fullName: string;
  phoneNumber: string;
  district: string;
  thana: string;
  streetAddress: string;
  isDefault: boolean;
};

type Profile = {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  avatarUrl: string | null;
  role: string;
  emailOrderUpdates: boolean;
  smsOrderUpdates: boolean;
  marketingEmails: boolean;
};

type Session = {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  lastActiveAt: string;
  createdAt: string;
  expiresAt: string;
};

type TabId = "profile" | "addresses" | "security" | "preferences";

const tabs: { id: TabId; label: string; description: string; icon: typeof UserRound }[] = [
  { id: "profile", label: "Personal details", description: "Your name and contact information", icon: UserRound },
  { id: "addresses", label: "Delivery addresses", description: "Where your orders are sent", icon: MapPin },
  { id: "security", label: "Sign-in & security", description: "Password and active devices", icon: ShieldCheck },
  { id: "preferences", label: "Communication", description: "Messages and updates from us", icon: Bell },
];

const fieldClass =
  "w-full rounded-lg border border-[#ded6c9] bg-white px-3.5 py-3 text-sm text-dark outline-none transition placeholder:text-[#aaa197] hover:border-[#c7b99f] focus:border-[#9c783e] focus:ring-2 focus:ring-[#b8924b]/10";
const labelClass = "mb-2 block text-[11px] font-semibold tracking-[0.04em] text-[#62594f]";

const emptyAddress = {
  fullName: "",
  phoneNumber: "",
  district: "",
  thana: "",
  streetAddress: "",
  isDefault: false,
};

export default function AccountPage() {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("profile");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentSession, setCurrentSession] = useState("");
  const [loading, setLoading] = useState(true);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [addressEdit, setAddressEdit] = useState<Address | null>(null);
  const [addressOpen, setAddressOpen] = useState(false);
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });
  const [addressForm, setAddressForm] = useState(emptyAddress);

  async function load() {
    try {
      const data = await apiFetch<{ user: Profile; addresses: Address[] }>("/api/account/profile");
      setProfile(data.user);
      setAddresses(data.addresses);
      setError("");
    } catch {
      router.replace("/login?redirect=%2Faccount");
    }
  }

  async function loadSessions() {
    setSessionsLoading(true);
    try {
      const data = await apiFetch<{ sessions: Session[]; currentSessionId: string }>("/api/account/sessions");
      setSessions(data.sessions);
      setCurrentSession(data.currentSessionId);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load your active sessions.");
    } finally {
      setSessionsLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    apiFetch<{ user: Profile; addresses: Address[] }>("/api/account/profile")
      .then((data) => {
        if (!active) return;
        setProfile(data.user);
        setAddresses(data.addresses);
      })
      .catch(() => {
        if (active) router.replace("/login?redirect=%2Faccount");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  function flash(message: string) {
    setNotice(message);
    setError("");
    window.setTimeout(() => setNotice(""), 3500);
  }

  async function submitProfile(event: FormEvent) {
    event.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      const data = await apiFetch<{ user: Profile; addresses: Address[] }>("/api/account/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name: profile.name,
          email: profile.email || "",
          phone: profile.phone,
        }),
      });
      setProfile(data.user);
      flash("Your details have been saved.");
      window.dispatchEvent(new Event("premily_auth_change"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save your details.");
    } finally {
      setSaving(false);
    }
  }

  async function submitPassword(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/api/account/password", {
        method: "PATCH",
        body: JSON.stringify(passwords),
      });
      setPasswords({ currentPassword: "", newPassword: "" });
      flash("Password updated. Other sessions have been signed out.");
      await loadSessions();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to update your password.");
    } finally {
      setSaving(false);
    }
  }

  async function submitAddress(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const url = addressEdit
        ? `/api/account/addresses/${addressEdit.id}`
        : "/api/account/addresses";
      await apiFetch(url, {
        method: addressEdit ? "PATCH" : "POST",
        body: JSON.stringify(addressForm),
      });
      setAddressOpen(false);
      setAddressEdit(null);
      setAddressForm(emptyAddress);
      await load();
      flash(addressEdit ? "Delivery address updated." : "Delivery address added.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save this address.");
    } finally {
      setSaving(false);
    }
  }

  async function removeAddress(id: string) {
    if (!window.confirm("Delete this delivery address?")) return;
    try {
      await apiFetch(`/api/account/addresses/${id}`, { method: "DELETE" });
      await load();
      flash("Delivery address deleted.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to delete this address.");
    }
  }

  async function makeDefault(id: string) {
    try {
      await apiFetch(`/api/account/addresses/${id}/default`, { method: "PATCH" });
      await load();
      flash("Default delivery address updated.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to update the default address.");
    }
  }

  async function savePreferences(patch: Partial<Profile>) {
    if (!profile) return;
    const previous = profile;
    setProfile({ ...profile, ...patch });
    try {
      await apiFetch("/api/account/preferences", {
        method: "PATCH",
        body: JSON.stringify({
          emailOrderUpdates: patch.emailOrderUpdates,
          smsOrderUpdates: patch.smsOrderUpdates,
          marketingEmails: patch.marketingEmails,
        }),
      });
      flash("Communication preferences saved.");
    } catch (e) {
      setProfile(previous);
      setError(e instanceof Error ? e.message : "Unable to save your preferences.");
    }
  }

  async function revokeSession(id: string) {
    try {
      await apiFetch(`/api/account/sessions/${id}`, { method: "DELETE" });
      await loadSessions();
      flash("That session has been signed out.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to sign out that session.");
    }
  }

  async function revokeOthers() {
    try {
      await apiFetch("/api/account/sessions/revoke-others", { method: "POST" });
      await loadSessions();
      flash("All other sessions have been signed out.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to sign out other sessions.");
    }
  }

  async function logout() {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Clear the local session even if the logout request cannot reach the API.
    }
    localStorage.removeItem("premily_user");
    window.dispatchEvent(new Event("premily_auth_change"));
    router.replace("/login");
  }

  function openNewAddress() {
    setAddressEdit(null);
    setAddressForm({
      ...emptyAddress,
      fullName: profile?.name ?? "",
      phoneNumber: profile?.phone ?? "",
      isDefault: addresses.length === 0,
    });
    setAddressOpen(true);
  }

  function openEditAddress(address: Address) {
    setAddressEdit(address);
    setAddressForm({
      fullName: address.fullName,
      phoneNumber: address.phoneNumber,
      district: address.district,
      thana: address.thana,
      streetAddress: address.streetAddress,
      isDefault: address.isDefault,
    });
    setAddressOpen(true);
  }

  if (loading) {
    return (
      <main className="grid min-h-[65vh] place-items-center bg-[#f8f6f1]">
        <div className="flex items-center gap-3 text-sm text-[#756d63]">
          <LoaderCircle className="size-4 animate-spin text-[#9c783e]" />
          Loading account
        </div>
      </main>
    );
  }

  if (!profile) return null;

  const activeTab = tabs.find((item) => item.id === tab)!;
  const initials = profile.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <main className="min-h-screen bg-[#f8f6f1] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-[1120px]">
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[11px] font-medium tracking-wide text-[#746b60] transition hover:text-[#241e19]"
          >
            <ArrowLeft className="size-3.5" />
            BACK TO PREMILY
          </Link>
          <span className="font-serif text-sm font-semibold tracking-[0.2em] text-[#6d5734]">
            PREMILY<span className="text-[#b8924b]">.</span>
          </span>
        </div>

        <header className="mb-9 border-b border-[#e5ded2] pb-7 sm:mb-10 sm:pb-8">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9b7a48]">
            Your account
          </p>
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-serif text-[2rem] font-medium leading-tight tracking-[-0.035em] text-[#211b17] sm:text-[2.7rem]">
                Account details
              </h1>
              <p className="mt-2 max-w-xl text-[13px] leading-6 text-[#756d63]">
                Your personal information, delivery details and account preferences.
              </p>
            </div>
            <div className="flex items-center gap-3 sm:pb-1">
              <div className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full border border-[#d8c7a9] bg-[#eee7da] font-serif text-sm text-[#705832]">
                {profile.avatarUrl ? (
                  <Image src={profile.avatarUrl} alt="" width={44} height={44} unoptimized className="size-full object-cover" />
                ) : (
                  initials || <UserRound className="size-4" />
                )}
              </div>
              <div className="min-w-0">
                <p className="max-w-[220px] truncate text-sm font-semibold text-[#28211b]">{profile.name}</p>
                <p className="max-w-[220px] truncate text-xs text-[#82796e]">{profile.email || profile.phone}</p>
              </div>
            </div>
          </div>
        </header>

        {(notice || error) && (
          <div
            role="status"
            className={`mb-6 flex items-start gap-2 border-l-2 px-4 py-3 text-xs leading-5 ${
              notice
                ? "border-[#8b9b77] bg-[#edf1e9] text-[#46583d]"
                : "border-[#b75b50] bg-[#f8ece9] text-[#8d3932]"
            }`}
          >
            {notice && <Check className="mt-0.5 size-3.5 shrink-0" />}
            <span>{notice || error}</span>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-12">
          <aside className="h-fit">
            <p className="mb-3 px-3 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#9b9184]">
              Account menu
            </p>
            <nav className="grid grid-cols-2 gap-1 sm:grid-cols-4 lg:grid-cols-1">
              {tabs.map((item) => {
                const Icon = item.icon;
                const selected = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab(item.id);
                      setError("");
                      if (item.id === "security") void loadSessions();
                    }}
                    aria-current={selected ? "page" : undefined}
                    className={`group flex min-h-[58px] items-center gap-3 border-b px-3 py-3 text-left transition lg:min-h-[68px] lg:border-b-0 lg:border-l-2 lg:px-4 ${
                      selected
                        ? "border-[#9b7843] bg-[#f0ebe2] text-[#2a2119]"
                        : "border-transparent text-[#776f65] hover:bg-[#f1eee8] hover:text-[#2a2119]"
                    }`}
                  >
                    <Icon className={`size-[17px] shrink-0 ${selected ? "text-[#8d6b39]" : "text-[#948a7d]"}`} />
                    <span className="min-w-0">
                      <span className="block text-[11px] font-semibold leading-4">{item.label}</span>
                      <span className="mt-0.5 hidden text-[10px] leading-4 text-[#948a7d] lg:block">{item.description}</span>
                    </span>
                    <ChevronRight className={`ml-auto hidden size-3.5 lg:block ${selected ? "text-[#9b7843]" : "text-transparent group-hover:text-[#b0a697]"}`} />
                  </button>
                );
              })}
            </nav>

            <div className="mt-5 border-t border-[#e5ded2] pt-4">
              <Link
                href="/account/orders"
                className="flex items-center gap-3 px-4 py-3 text-[11px] font-medium text-[#71685d] transition hover:text-[#2a2119]"
              >
                <ClipboardList className="size-[17px] text-[#948a7d]" />
                Order history
                <ChevronRight className="ml-auto size-3.5 text-[#b0a697]" />
              </Link>
              <button
                type="button"
                onClick={logout}
                className="flex w-full items-center gap-3 px-4 py-3 text-left text-[11px] font-medium text-[#9a5148] transition hover:bg-[#f5eeeb]"
              >
                <LogOut className="size-[17px]" />
                Sign out
              </button>
            </div>
          </aside>

          <section className="min-w-0 border-t border-[#e5ded2] pt-7 lg:border-t-0 lg:pt-0">
            <div className="mb-7 border-b border-[#e5ded2] pb-5">
              <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#9b7a48]">
                {activeTab.label}
              </p>
              <h2 className="font-serif text-[1.55rem] font-medium tracking-[-0.025em] text-[#241e19]">
                {tab === "profile" && "Personal information"}
                {tab === "addresses" && "Your delivery addresses"}
                {tab === "security" && "Sign-in and security"}
                {tab === "preferences" && "Communication preferences"}
              </h2>
              <p className="mt-2 text-xs leading-5 text-[#82796e]">{activeTab.description}.</p>
            </div>

            {tab === "profile" && (
              <form onSubmit={submitProfile} className="max-w-2xl">
                <div className="mb-7 flex items-center gap-4 border-b border-[#eee8df] pb-7">
                  <div className="grid size-[58px] shrink-0 place-items-center overflow-hidden rounded-full border border-[#d8c7a9] bg-[#f0ebe2] font-serif text-lg text-[#705832]">
                    {profile.avatarUrl ? (
                      <Image src={profile.avatarUrl} alt="" width={58} height={58} unoptimized className="size-full object-cover" />
                    ) : (
                      initials || <UserRound className="size-5" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#2a2119]">{profile.name}</p>
                    <p className="mt-1 text-[11px] text-[#82796e]">Your PREMILY account</p>
                  </div>
                </div>

                <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="account-name" className={labelClass}>Full name</label>
                    <input
                      id="account-name"
                      required
                      minLength={2}
                      maxLength={100}
                      autoComplete="name"
                      className={fieldClass}
                      value={profile.name}
                      onChange={(event) => setProfile({ ...profile, name: event.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor="account-phone" className={labelClass}>Mobile number</label>
                    <input
                      id="account-phone"
                      required
                      pattern="01[3-9][0-9]{8}"
                      autoComplete="tel"
                      inputMode="tel"
                      className={fieldClass}
                      value={profile.phone}
                      onChange={(event) => setProfile({ ...profile, phone: event.target.value })}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="account-email" className={labelClass}>Email address <span className="font-normal text-[#a0978c]">(optional)</span></label>
                    <input
                      id="account-email"
                      type="email"
                      autoComplete="email"
                      className={fieldClass}
                      placeholder="Add an email address"
                      value={profile.email || ""}
                      onChange={(event) => setProfile({ ...profile, email: event.target.value || null })}
                    />
                  </div>
                </div>

                <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#eee8df] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[10px] leading-5 text-[#938a7f]">Your contact details are used for account and order communication.</p>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 bg-[#29221b] px-5 py-3 text-[11px] font-semibold tracking-wide text-[#f5eee2] transition hover:bg-[#493a29] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? <LoaderCircle className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
                    Save details
                  </button>
                </div>
              </form>
            )}

            {tab === "addresses" && (
              <div>
                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="max-w-md text-xs leading-5 text-[#82796e]">
                    Save delivery destinations to make future orders quicker.
                  </p>
                  <button
                    type="button"
                    onClick={openNewAddress}
                    className="inline-flex items-center justify-center gap-2 border border-[#cfc3b0] px-4 py-2.5 text-[11px] font-semibold text-[#44382a] transition hover:border-[#9b7843] hover:bg-[#f3eee5]"
                  >
                    <Plus className="size-3.5" />
                    Add address
                  </button>
                </div>

                {addresses.length === 0 ? (
                  <div className="border-y border-dashed border-[#d9d0c3] py-12 text-center">
                    <MapPin className="mx-auto size-5 text-[#a58b62]" />
                    <h3 className="mt-4 font-serif text-lg text-[#30271f]">No saved addresses</h3>
                    <p className="mx-auto mt-2 max-w-xs text-xs leading-5 text-[#82796e]">
                      Your saved delivery locations will appear here.
                    </p>
                    <button
                      type="button"
                      onClick={openNewAddress}
                      className="mt-5 text-[11px] font-semibold text-[#8a693b] underline decoration-[#c9b48e] underline-offset-4 hover:text-[#493a29]"
                    >
                      Add your first address
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-[#e9e2d8]">
                    {addresses.map((address) => (
                      <article key={address.id} className="py-5 first:pt-1">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-sm font-semibold text-[#2a2119]">{address.fullName}</h3>
                              {address.isDefault && (
                                <span className="border border-[#d8c7a9] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#85683e]">
                                  Default
                                </span>
                              )}
                            </div>
                            <p className="mt-1.5 text-xs text-[#82796e]">{address.phoneNumber}</p>
                            <p className="mt-3 max-w-lg text-xs leading-5 text-[#4f473e]">
                              {address.streetAddress}, {address.thana}, {address.district}
                            </p>
                          </div>
                          <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 text-[10px] font-semibold">
                            <button type="button" onClick={() => openEditAddress(address)} className="text-[#81633a] hover:underline">Edit</button>
                            {!address.isDefault && (
                              <button type="button" onClick={() => void makeDefault(address.id)} className="text-[#756d63] hover:text-[#2a2119] hover:underline">
                                Make default
                              </button>
                            )}
                            <button type="button" onClick={() => void removeAddress(address.id)} className="inline-flex items-center gap-1 text-[#a05249] hover:underline">
                              <Trash2 className="size-3" />
                              Delete
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "security" && (
              <div className="max-w-2xl">
                <form onSubmit={submitPassword} className="border-b border-[#e9e2d8] pb-8">
                  <div className="mb-5 flex items-start gap-3">
                    <KeyRound className="mt-0.5 size-4 text-[#9b7a48]" />
                    <div>
                      <h3 className="text-sm font-semibold text-[#2a2119]">Change password</h3>
                      <p className="mt-1 text-[11px] leading-5 text-[#82796e]">Choose a new password you do not use on other sites.</p>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="current-password" className={labelClass}>Current password</label>
                      <input
                        id="current-password"
                        required
                        type="password"
                        autoComplete="current-password"
                        className={fieldClass}
                        value={passwords.currentPassword}
                        onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })}
                      />
                    </div>
                    <div>
                      <label htmlFor="new-password" className={labelClass}>New password</label>
                      <input
                        id="new-password"
                        required
                        minLength={8}
                        maxLength={128}
                        type="password"
                        autoComplete="new-password"
                        className={fieldClass}
                        value={passwords.newPassword}
                        onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })}
                      />
                      <p className="mt-1.5 text-[10px] text-[#938a7f]">At least 8 characters.</p>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="mt-5 inline-flex items-center gap-2 bg-[#29221b] px-4 py-3 text-[11px] font-semibold text-[#f5eee2] transition hover:bg-[#493a29] disabled:opacity-60"
                  >
                    {saving ? <LoaderCircle className="size-3.5 animate-spin" /> : <KeyRound className="size-3.5" />}
                    Update password
                  </button>
                </form>

                <div className="pt-7">
                  <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                      <h3 className="text-sm font-semibold text-[#2a2119]">Active sessions</h3>
                      <p className="mt-1 text-[11px] text-[#82796e]">Devices currently signed in to your account.</p>
                    </div>
                    {sessions.length > 1 && (
                      <button type="button" onClick={() => void revokeOthers()} className="self-start text-[10px] font-semibold text-[#9a5148] hover:underline sm:self-auto">
                        Sign out other devices
                      </button>
                    )}
                  </div>

                  {sessionsLoading ? (
                    <div className="flex items-center gap-2 py-6 text-xs text-[#82796e]">
                      <LoaderCircle className="size-3.5 animate-spin" />
                      Loading active sessions
                    </div>
                  ) : sessions.length === 0 ? (
                    <p className="border-y border-dashed border-[#d9d0c3] py-7 text-xs text-[#82796e]">
                      No active session details are available.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#e9e2d8]">
                      {sessions.map((session) => (
                        <div key={session.id} className="flex items-start gap-3 py-4 first:pt-1">
                          <MonitorSmartphone className="mt-0.5 size-4 shrink-0 text-[#9b7a48]" />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="break-words text-xs font-semibold text-[#342b23]">
                                {session.userAgent || "Device information unavailable"}
                              </p>
                              {session.id === currentSession && (
                                <span className="border border-[#d8c7a9] px-1.5 py-0.5 text-[9px] font-semibold text-[#85683e]">This device</span>
                              )}
                            </div>
                            <p className="mt-1 text-[10px] leading-5 text-[#938a7f]">
                              {session.ipAddress ? `IP: ${session.ipAddress} · ` : ""}
                              Last active {new Date(session.lastActiveAt).toLocaleString()}
                            </p>
                          </div>
                          {session.id !== currentSession && (
                            <button type="button" onClick={() => void revokeSession(session.id)} className="shrink-0 text-[10px] font-semibold text-[#a05249] hover:underline">
                              Sign out
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === "preferences" && (
              <div className="max-w-2xl">
                <p className="mb-4 text-xs leading-5 text-[#82796e]">
                  Control which updates you receive from PREMILY.
                </p>
                <div className="divide-y divide-[#e9e2d8]">
                  {[
                    {
                      key: "emailOrderUpdates",
                      title: "Order updates by email",
                      description: "Confirmation and delivery updates sent to your email address.",
                    },
                    {
                      key: "smsOrderUpdates",
                      title: "Order updates by SMS",
                      description: "Important order and delivery messages sent to your mobile.",
                    },
                    {
                      key: "marketingEmails",
                      title: "Offers and announcements",
                      description: "Occasional news about launches, collections and offers.",
                    },
                  ].map((item) => {
                    const checked = Boolean(profile[item.key as keyof Profile]);
                    return (
                      <label key={item.key} className="flex cursor-pointer items-center justify-between gap-5 py-5 first:pt-3">
                        <span className="min-w-0">
                          <span className="block text-xs font-semibold text-[#30271f]">{item.title}</span>
                          <span className="mt-1.5 block max-w-md text-[11px] leading-5 text-[#82796e]">{item.description}</span>
                        </span>
                        <input
                          type="checkbox"
                          className="size-4 shrink-0 accent-[#9b7843]"
                          checked={checked}
                          onChange={(event) => void savePreferences({ [item.key]: event.target.checked })}
                        />
                      </label>
                    );
                  })}
                </div>
                <p className="mt-5 border-t border-[#e9e2d8] pt-4 text-[10px] leading-5 text-[#938a7f]">
                  You can change these choices at any time.
                </p>
              </div>
            )}
          </section>
        </div>

        <footer className="mt-12 border-t border-[#e5ded2] pt-5 text-center">
          <p className="font-serif text-[10px] tracking-[0.22em] text-[#a08c6d]">PREMILY</p>
        </footer>
      </div>

      {addressOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#211b17]/55 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setAddressOpen(false);
          }}
        >
          <form
            onSubmit={submitAddress}
            className="max-h-[92vh] w-full max-w-[540px] overflow-y-auto border border-[#ded6c9] bg-[#fbfaf7] p-5 shadow-2xl sm:p-8"
          >
            <div className="mb-6 flex items-start justify-between border-b border-[#e5ded2] pb-5">
              <div>
                <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#9b7a48]">Delivery details</p>
                <h3 className="font-serif text-xl text-[#241e19]">{addressEdit ? "Edit address" : "Add an address"}</h3>
                <p className="mt-1 text-[11px] text-[#82796e]">Enter the destination for your delivery.</p>
              </div>
              <button type="button" onClick={() => setAddressOpen(false)} aria-label="Close address form" className="grid size-8 place-items-center text-[#82796e] transition hover:bg-[#eee8df] hover:text-[#241e19]">
                <X className="size-4" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {([
                ["fullName", "Recipient name"],
                ["phoneNumber", "Phone number"],
                ["district", "District"],
                ["thana", "Thana / Upazila"],
              ] as const).map(([key, title]) => (
                <div key={key}>
                  <label htmlFor={`address-${key}`} className={labelClass}>{title}</label>
                  <input
                    id={`address-${key}`}
                    required
                    className={fieldClass}
                    value={addressForm[key]}
                    onChange={(event) => setAddressForm({ ...addressForm, [key]: event.target.value })}
                  />
                </div>
              ))}
            </div>

            <div className="mt-4">
              <label htmlFor="address-street" className={labelClass}>Street address</label>
              <textarea
                id="address-street"
                required
                minLength={5}
                rows={3}
                className={fieldClass}
                value={addressForm.streetAddress}
                onChange={(event) => setAddressForm({ ...addressForm, streetAddress: event.target.value })}
              />
            </div>

            <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-[11px] text-[#5e554b]">
              <input
                type="checkbox"
                className="size-4 accent-[#9b7843]"
                checked={addressForm.isDefault}
                onChange={(event) => setAddressForm({ ...addressForm, isDefault: event.target.checked })}
              />
              Set as my default delivery address
            </label>

            <div className="mt-7 flex flex-col-reverse gap-2 border-t border-[#e5ded2] pt-5 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setAddressOpen(false)} className="border border-[#d8d0c4] px-5 py-3 text-[11px] font-semibold text-[#71685d] transition hover:bg-[#f0ebe2]">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 bg-[#29221b] px-5 py-3 text-[11px] font-semibold text-[#f5eee2] transition hover:bg-[#493a29] disabled:opacity-60">
                {saving && <LoaderCircle className="size-3.5 animate-spin" />}
                {addressEdit ? "Save address" : "Add address"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
