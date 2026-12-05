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
  "w-full rounded-xl border border-border-gold bg-surface px-4 py-3.5 text-sm text-dark outline-none transition placeholder:text-muted/70 hover:border-deep/60 focus:border-deep focus:ring-2 focus:ring-deep/15";
const labelClass = "sr-only";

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
      <main className="grid min-h-[70vh] place-items-center bg-cream px-4">
        <div className="flex items-center gap-3 rounded-2xl border border-border-gold bg-surface px-6 py-5 text-sm text-muted shadow-sm">
          <LoaderCircle className="size-4 animate-spin text-deep" />
          Preparing your account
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
    <main className="min-h-screen bg-cream px-4 pb-12 pt-5 sm:px-6 sm:pt-8">
      <div className="mx-auto max-w-[1240px]">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 rounded-full border border-border-gold bg-surface/70 px-3.5 py-2 text-[10px] font-semibold tracking-[0.12em] text-muted transition hover:border-deep/50 hover:text-dark">
            <ArrowLeft className="size-3.5" />
            CONTINUE SHOPPING
          </Link>
          <Link href="/" aria-label="Premily home" className="font-serif text-base font-semibold tracking-[0.22em] text-dark sm:text-lg">
            PREMILY<span className="text-deep">.</span>
          </Link>
          <Link href="/account/orders" className="inline-flex items-center gap-2 rounded-full px-2 py-2 text-[10px] font-semibold text-muted transition hover:text-deep sm:px-3">
            <ClipboardList className="size-4" />
            <span className="hidden sm:inline">MY ORDERS</span>
          </Link>
        </div>

        <header className="relative mb-7 overflow-hidden rounded-[26px] bg-dark px-6 py-7 text-cream shadow-[0_18px_45px_-28px_rgba(30,25,22,0.65)] sm:px-9 sm:py-9">
          <div className="pointer-events-none absolute -right-16 -top-28 size-80 rounded-full border border-gold/20" />
          <div className="pointer-events-none absolute -right-2 -top-16 size-56 rounded-full border border-gold/15" />
          <div className="pointer-events-none absolute bottom-0 right-[22%] h-px w-52 bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
          <div className="relative flex flex-col justify-between gap-7 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.28em] text-light-gold">
                <span className="size-1.5 rounded-full bg-gold" />
                Your PREMILY account
              </div>
              <h1 className="font-serif text-[2rem] font-medium leading-[1.12] tracking-[-0.035em] text-cream sm:text-[2.8rem]">
                Your space. <span className="text-light-gold">Your details.</span>
              </h1>
              <p className="mt-3 max-w-lg text-xs leading-6 text-cream/65 sm:text-[13px]">
                Keep your information, delivery destinations and account settings exactly how you want them.
              </p>
            </div>
            <div className="flex min-w-0 items-center gap-3 self-start rounded-2xl border border-cream/10 bg-cream/[0.06] p-3 sm:min-w-[245px] sm:self-auto sm:p-4">
              <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-full border border-gold/50 bg-gold/15 font-serif text-base text-light-gold">
                {profile.avatarUrl ? (
                  <Image src={profile.avatarUrl} alt="" width={48} height={48} unoptimized className="size-full object-cover" />
                ) : (
                  initials || <UserRound className="size-5" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-light-gold/80">Welcome back</p>
                <p className="mt-1 truncate text-sm font-semibold text-cream">{profile.name}</p>
                <p className="mt-0.5 truncate text-[10px] text-cream/55">{profile.email || profile.phone}</p>
              </div>
            </div>
          </div>
          <div className="relative mt-7 grid grid-cols-2 gap-3 border-t border-cream/10 pt-5 sm:flex sm:gap-10">
            <div>
              <p className="font-serif text-xl text-light-gold">{addresses.length.toString().padStart(2, "0")}</p>
              <p className="mt-1 text-[9px] uppercase tracking-[0.16em] text-cream/50">Saved addresses</p>
            </div>
            <div>
              <p className="font-serif text-xl text-light-gold">{profile.email ? "Set" : "—"}</p>
              <p className="mt-1 text-[9px] uppercase tracking-[0.16em] text-cream/50">Email contact</p>
            </div>
            <div className="col-span-2 hidden sm:block sm:border-l sm:border-cream/10 sm:pl-10">
              <p className="text-[11px] text-cream/75">A little care goes a long way.</p>
              <p className="mt-1 text-[10px] text-cream/45">Review your details before your next order.</p>
            </div>
          </div>
        </header>

        {(notice || error) && (
          <div role="status" className={"mb-6 flex items-start gap-3 rounded-xl border px-4 py-3 text-xs leading-5 shadow-sm " + (notice ? "border-success-border bg-success-bg text-success" : "border-error-border bg-error-bg text-error")}>
            {notice ? <Check className="mt-0.5 size-4 shrink-0" /> : <X className="mt-0.5 size-4 shrink-0" />}
            <span>{notice || error}</span>
          </div>
        )}

        <div className="grid items-start gap-5 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-7">
          <aside className="rounded-2xl border border-border-gold bg-surface p-3 shadow-[0_8px_28px_-24px_rgba(30,25,22,0.35)] lg:sticky lg:top-6">
            <div className="hidden px-3 pb-3 pt-2 lg:block">
              <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-deep">Account centre</p>
              <p className="mt-1 text-[11px] text-muted">Manage your PREMILY experience</p>
            </div>
            <nav aria-label="Account sections" className="flex gap-1 overflow-x-auto pb-1 no-scrollbar lg:flex-col lg:overflow-visible lg:pb-0">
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
                    className={"group flex min-h-[54px] min-w-[145px] flex-1 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition lg:min-w-0 lg:flex-none lg:gap-3 lg:px-3.5 " + (selected ? "bg-cream text-dark shadow-[inset_0_0_0_1px_rgba(184,146,75,0.22)]" : "text-muted hover:bg-surface-subtle hover:text-dark")}
                  >
                    <span className={"grid size-8 shrink-0 place-items-center rounded-lg transition " + (selected ? "bg-dark text-light-gold" : "bg-surface-subtle text-muted group-hover:text-deep")}>
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block whitespace-nowrap text-[10px] font-semibold leading-4 sm:text-[11px]">{item.label}</span>
                      <span className="mt-0.5 hidden text-[9px] leading-4 text-muted/75 lg:block">{item.description}</span>
                    </span>
                    <ChevronRight className={"hidden size-3.5 shrink-0 lg:block " + (selected ? "text-deep" : "text-transparent group-hover:text-muted/60")} />
                  </button>
                );
              })}
            </nav>
            <div className="mt-3 hidden border-t border-border-gold pt-3 lg:block">
              <Link href="/account/orders" className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-[11px] font-medium text-muted transition hover:bg-surface-subtle hover:text-dark">
                <ClipboardList className="size-4" />
                Order history
                <ChevronRight className="ml-auto size-3.5" />
              </Link>
              <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-[11px] font-medium text-error transition hover:bg-error-bg">
                <LogOut className="size-4" />
                Sign out
              </button>
            </div>
          </aside>

          <section className="min-w-0 rounded-2xl border border-border-gold bg-surface p-5 shadow-[0_12px_35px_-30px_rgba(30,25,22,0.4)] sm:p-7 lg:p-8">
            <div className="mb-7 flex flex-col justify-between gap-4 border-b border-border-gold pb-6 sm:flex-row sm:items-center">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="h-px w-5 bg-deep" />
                  <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-deep">{activeTab.label}</p>
                </div>
                <h2 className="font-serif text-[1.55rem] font-medium tracking-[-0.025em] text-dark sm:text-[1.8rem]">
                  {tab === "profile" && "Personal information"}
                  {tab === "addresses" && "Delivery addresses"}
                  {tab === "security" && "Sign-in & security"}
                  {tab === "preferences" && "Your communication"}
                </h2>
                <p className="mt-1.5 text-[11px] leading-5 text-muted">{activeTab.description}.</p>
              </div>
              <span className="hidden size-11 shrink-0 place-items-center rounded-xl bg-cream text-deep sm:grid">
                {tab === "profile" && <UserRound className="size-5" />}
                {tab === "addresses" && <MapPin className="size-5" />}
                {tab === "security" && <ShieldCheck className="size-5" />}
                {tab === "preferences" && <Bell className="size-5" />}
              </span>
            </div>

            {tab === "profile" && (
              <form onSubmit={submitProfile} className="max-w-3xl">
                <div className="mb-7 flex flex-col gap-4 rounded-2xl bg-cream p-4 sm:flex-row sm:items-center sm:p-5">
                  <div className="grid size-[62px] shrink-0 place-items-center overflow-hidden rounded-2xl border border-deep/25 bg-surface font-serif text-xl text-deep shadow-sm">
                    {profile.avatarUrl ? (
                      <Image src={profile.avatarUrl} alt="" width={62} height={62} unoptimized className="size-full object-cover" />
                    ) : (
                      initials || <UserRound className="size-5" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-deep">Profile overview</p>
                    <p className="mt-1 truncate font-serif text-lg text-dark">{profile.name}</p>
                    <p className="mt-0.5 truncate text-[11px] text-muted">{profile.email || profile.phone}</p>
                  </div>
                  <div className="rounded-xl border border-border-gold bg-surface px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
                    {profile.role === "CUSTOMER" ? "Customer account" : profile.role}
                  </div>
                </div>

                <div className="mb-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-dark">Contact information</p>
                  <p className="mt-1 text-[10px] text-muted">Keep these details current so your orders reach you.</p>
                </div>
                <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="account-name" className={labelClass}>Full name</label>
                    <input id="account-name" required minLength={2} maxLength={100} autoComplete="name" className={fieldClass} placeholder="Full name" value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} />
                  </div>
                  <div>
                    <label htmlFor="account-phone" className={labelClass}>Mobile number</label>
                    <input id="account-phone" required pattern="01[3-9][0-9]{8}" autoComplete="tel" inputMode="tel" className={fieldClass} placeholder="Mobile number" value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} />
                    <p className="mt-1.5 text-[9px] text-muted/75">Use your 11-digit Bangladesh mobile number.</p>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="account-email" className={labelClass}>Email address</label>
                    <input id="account-email" type="email" autoComplete="email" className={fieldClass} placeholder="Email address (optional)" value={profile.email || ""} onChange={(event) => setProfile({ ...profile, email: event.target.value || null })} />
                  </div>
                </div>
                <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border-gold pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="max-w-sm text-[10px] leading-5 text-muted">Your contact details are used for account and order communication.</p>
                  <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-dark px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-cream shadow-sm transition hover:bg-dark/90 disabled:cursor-not-allowed disabled:opacity-60">
                    {saving ? <LoaderCircle className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
                    Save changes
                  </button>
                </div>
              </form>
            )}

            {tab === "addresses" && (
              <div>
                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="max-w-md text-[11px] leading-5 text-muted">Save the places you love to receive your PREMILY orders. Your default address is selected for quicker checkout.</p>
                  <button type="button" onClick={openNewAddress} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-dark px-4 py-3 text-[10px] font-bold uppercase tracking-[0.1em] text-cream transition hover:bg-dark/90">
                    <Plus className="size-3.5" />
                    Add address
                  </button>
                </div>
                {addresses.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-deep/35 bg-cream/60 px-5 py-12 text-center">
                    <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-surface text-deep shadow-sm"><MapPin className="size-5" /></span>
                    <h3 className="mt-4 font-serif text-xl text-dark">A place to call home</h3>
                    <p className="mx-auto mt-2 max-w-xs text-[11px] leading-5 text-muted">You have not saved a delivery address yet. Add one to make your next checkout easier.</p>
                    <button type="button" onClick={openNewAddress} className="mt-5 inline-flex items-center gap-2 rounded-full border border-deep/40 bg-surface px-4 py-2.5 text-[10px] font-bold text-deep transition hover:border-deep hover:bg-cream">
                      <Plus className="size-3.5" /> Add your first address
                    </button>
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {addresses.map((address) => (
                      <article key={address.id} className="flex min-h-[220px] flex-col rounded-2xl border border-border-gold bg-surface p-5 transition hover:border-deep/45 hover:shadow-[0_12px_30px_-24px_rgba(30,25,22,0.45)]">
                        <div className="mb-4 flex items-start justify-between gap-3">
                          <span className="grid size-9 place-items-center rounded-xl bg-cream text-deep"><MapPin className="size-4" /></span>
                          {address.isDefault ? (
                            <span className="rounded-full border border-deep/30 bg-cream px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.13em] text-deep">Default address</span>
                          ) : (
                            <button type="button" onClick={() => void makeDefault(address.id)} className="text-[9px] font-semibold text-muted underline decoration-border-gold underline-offset-4 transition hover:text-deep">Make default</button>
                          )}
                        </div>
                        <h3 className="text-sm font-bold text-dark">{address.fullName}</h3>
                        <p className="mt-1 text-[10px] text-muted">{address.phoneNumber}</p>
                        <p className="mt-3 flex-1 text-[11px] leading-5 text-muted">{address.streetAddress}, {address.thana}, {address.district}</p>
                        <div className="mt-5 flex items-center gap-4 border-t border-border-gold pt-3 text-[9px] font-bold uppercase tracking-[0.1em]">
                          <button type="button" onClick={() => openEditAddress(address)} className="text-deep transition hover:text-dark">Edit</button>
                          <button type="button" onClick={() => void removeAddress(address.id)} className="inline-flex items-center gap-1 text-error transition hover:opacity-75"><Trash2 className="size-3" /> Delete</button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "security" && (
              <div className="space-y-7">
                <form onSubmit={submitPassword} className="rounded-2xl border border-border-gold bg-surface p-4 sm:p-5">
                  <div className="mb-5 flex items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cream text-deep"><KeyRound className="size-4" /></span>
                    <div>
                      <h3 className="text-sm font-bold text-dark">Change password</h3>
                      <p className="mt-1 text-[10px] leading-5 text-muted">Use a strong password that you do not use on other websites.</p>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="current-password" className={labelClass}>Current password</label>
                      <input id="current-password" required type="password" autoComplete="current-password" className={fieldClass} placeholder="Current password" value={passwords.currentPassword} onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })} />
                    </div>
                    <div>
                      <label htmlFor="new-password" className={labelClass}>New password</label>
                      <input id="new-password" required minLength={8} maxLength={128} type="password" autoComplete="new-password" className={fieldClass} placeholder="New password" value={passwords.newPassword} onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })} />
                      <p className="mt-1.5 text-[9px] text-muted/75">At least 8 characters.</p>
                    </div>
                  </div>
                  <div className="mt-5 flex justify-end border-t border-border-gold pt-4">
                    <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-dark px-4 py-3 text-[10px] font-bold uppercase tracking-[0.1em] text-cream transition hover:bg-dark/90 disabled:opacity-60">
                      {saving ? <LoaderCircle className="size-3.5 animate-spin" /> : <KeyRound className="size-3.5" />}
                      Update password
                    </button>
                  </div>
                </form>

                <div className="rounded-2xl border border-border-gold bg-cream/55 p-4 sm:p-5">
                  <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border-gold bg-surface text-deep"><MonitorSmartphone className="size-4" /></span>
                      <div>
                        <h3 className="text-sm font-bold text-dark">Active devices</h3>
                        <p className="mt-1 text-[10px] leading-5 text-muted">Review where your account is currently signed in.</p>
                      </div>
                    </div>
                    {sessions.length > 1 && <button type="button" onClick={() => void revokeOthers()} className="self-start text-[9px] font-bold uppercase tracking-[0.1em] text-error hover:underline sm:self-auto">Sign out other devices</button>}
                  </div>
                  {sessionsLoading ? (
                    <div className="flex items-center gap-2 py-6 text-xs text-muted"><LoaderCircle className="size-3.5 animate-spin" /> Loading active sessions</div>
                  ) : sessions.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-border-gold bg-surface/70 px-4 py-6 text-[10px] text-muted">No active session details are available.</p>
                  ) : (
                    <div className="space-y-2">
                      {sessions.map((session) => (
                        <div key={session.id} className="flex items-start gap-3 rounded-xl border border-border-gold bg-surface p-3.5">
                          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-cream text-deep"><MonitorSmartphone className="size-4" /></span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="break-words text-[10px] font-bold text-dark">{session.userAgent || "Device information unavailable"}</p>
                              {session.id === currentSession && <span className="rounded-full bg-success-bg px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.1em] text-success">This device</span>}
                            </div>
                            <p className="mt-1 text-[9px] leading-5 text-muted/80">{session.ipAddress ? "IP: " + session.ipAddress + " · " : ""}Last active {new Date(session.lastActiveAt).toLocaleString()}</p>
                          </div>
                          {session.id !== currentSession && <button type="button" onClick={() => void revokeSession(session.id)} className="shrink-0 text-[9px] font-bold text-error hover:underline">Sign out</button>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === "preferences" && (
              <div>
                <div className="mb-5 rounded-xl bg-cream px-4 py-3 text-[10px] leading-5 text-muted">
                  Choose the messages you would like to receive. You can update these settings whenever you like.
                </div>
                <div className="space-y-3">
                  {[
                    { key: "emailOrderUpdates", title: "Order updates by email", description: "Confirmation and delivery updates sent to your email address.", icon: Bell },
                    { key: "smsOrderUpdates", title: "Order updates by SMS", description: "Important order and delivery messages sent to your mobile.", icon: MonitorSmartphone },
                    { key: "marketingEmails", title: "Offers and announcements", description: "Occasional news about launches, collections and offers.", icon: ClipboardList },
                  ].map((item) => {
                    const checked = Boolean(profile[item.key as keyof Profile]);
                    const Icon = item.icon;
                    return (
                      <label key={item.key} className="flex cursor-pointer items-center gap-4 rounded-2xl border border-border-gold bg-surface p-4 transition hover:border-deep/40 sm:p-5">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cream text-deep"><Icon className="size-4" /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[11px] font-bold text-dark">{item.title}</span>
                          <span className="mt-1 block max-w-md text-[10px] leading-5 text-muted">{item.description}</span>
                        </span>
                        <span className={"relative h-6 w-11 shrink-0 rounded-full p-1 transition " + (checked ? "bg-deep" : "bg-border-gold")}>
                          <input type="checkbox" className="peer sr-only" checked={checked} onChange={(event) => void savePreferences({ [item.key]: event.target.checked })} />
                          <span className={"block size-4 rounded-full bg-white shadow-sm transition-transform " + (checked ? "translate-x-5" : "translate-x-0")} />
                        </span>
                      </label>
                    );
                  })}
                </div>
                <p className="mt-5 border-t border-border-gold pt-4 text-[9px] leading-5 text-muted/75">Your choices are saved automatically when you switch a setting.</p>
              </div>
            )}
          </section>
        </div>

        <div className="mt-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-border-gold/80 bg-surface/55 px-5 py-4 sm:flex-row">
          <p className="font-serif text-[10px] tracking-[0.2em] text-deep">PREMILY<span className="text-dark">.</span></p>
          <div className="flex items-center gap-5 text-[9px] font-semibold text-muted">
            <Link href="/account/orders" className="transition hover:text-deep">ORDER HISTORY</Link>
            <button type="button" onClick={logout} className="inline-flex items-center gap-1.5 text-error transition hover:opacity-75"><LogOut className="size-3" /> SIGN OUT</button>
          </div>
        </div>
      </div>

      {addressOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-dark/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setAddressOpen(false);
          }}
        >
          <form onSubmit={submitAddress} className="max-h-[92vh] w-full max-w-[560px] overflow-y-auto rounded-[24px] border border-border-gold bg-surface p-5 shadow-2xl sm:p-7">
            <div className="mb-6 flex items-start justify-between border-b border-border-gold pb-5">
              <div>
                <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.2em] text-deep">Delivery details</p>
                <h3 className="font-serif text-2xl text-dark">{addressEdit ? "Edit address" : "Add a new address"}</h3>
                <p className="mt-1 text-[10px] text-muted">Where should we send your next order?</p>
              </div>
              <button type="button" onClick={() => setAddressOpen(false)} aria-label="Close address form" className="grid size-9 place-items-center rounded-full bg-cream text-muted transition hover:bg-surface-subtle hover:text-dark">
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
                  <label htmlFor={"address-" + key} className={labelClass}>{title}</label>
                  <input id={"address-" + key} required className={fieldClass} placeholder={title} value={addressForm[key]} onChange={(event) => setAddressForm({ ...addressForm, [key]: event.target.value })} />
                </div>
              ))}
            </div>
            <div className="mt-4">
              <label htmlFor="address-street" className={labelClass}>Street address</label>
              <textarea id="address-street" required minLength={5} rows={3} className={fieldClass} placeholder="House, road, area and delivery instructions" value={addressForm.streetAddress} onChange={(event) => setAddressForm({ ...addressForm, streetAddress: event.target.value })} />
            </div>
            <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-xl bg-cream px-4 py-3 text-[10px] font-medium text-dark">
              <input type="checkbox" className="size-4 accent-deep" checked={addressForm.isDefault} onChange={(event) => setAddressForm({ ...addressForm, isDefault: event.target.checked })} />
              Set as my default delivery address
            </label>
            <div className="mt-7 flex flex-col-reverse gap-2 border-t border-border-gold pt-5 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setAddressOpen(false)} className="rounded-xl border border-border-gold px-5 py-3 text-[10px] font-bold uppercase tracking-[0.1em] text-muted transition hover:bg-cream">Cancel</button>
              <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-dark px-5 py-3 text-[10px] font-bold uppercase tracking-[0.1em] text-cream transition hover:bg-dark/90 disabled:opacity-60">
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
