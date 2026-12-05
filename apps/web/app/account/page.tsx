"use client";

import { apiFetch } from "@/lib/api";
import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Camera, Check, ClipboardList, KeyRound, LoaderCircle, LogOut, MapPin, Plus, Save, ShieldCheck, Trash2, UserRound, Bell, MonitorSmartphone } from "lucide-react";

type Address = { id:string; fullName:string; phoneNumber:string; district:string; thana:string; streetAddress:string; isDefault:boolean };
type Profile = { id:string; name:string; email:string|null; phone:string; avatarUrl:string|null; role:string; emailOrderUpdates:boolean; smsOrderUpdates:boolean; marketingEmails:boolean };
type Session = { id:string; userAgent:string|null; ipAddress:string|null; lastActiveAt:string; createdAt:string; expiresAt:string };

const inputClass = "w-full rounded-xl border border-border-gold bg-white/80 px-3.5 py-3 text-sm text-dark outline-none transition focus:border-deep focus:ring-2 focus:ring-deep/10";
const labelClass = "mb-1.5 block text-xs font-semibold text-dark";

export default function AccountPage() {
  const router = useRouter();
  const [tab,setTab] = useState("profile");
  const [profile,setProfile] = useState<Profile|null>(null);
  const [addresses,setAddresses] = useState<Address[]>([]);
  const [sessions,setSessions] = useState<Session[]>([]);
  const [currentSession,setCurrentSession] = useState("");
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [notice,setNotice] = useState("");
  const [error,setError] = useState("");
  const [addressEdit,setAddressEdit] = useState<Address|null>(null);
  const [addressOpen,setAddressOpen] = useState(false);
  const [passwords,setPasswords] = useState({currentPassword:"",newPassword:""});
  const [addressForm,setAddressForm] = useState({fullName:"",phoneNumber:"",district:"",thana:"",streetAddress:"",isDefault:false});

  async function load() {
    try {
      const data = await apiFetch<{user:Profile;addresses:Address[]}>("/api/account/profile");
      setProfile(data.user);
      setAddresses(data.addresses);
      setError("");
    } catch {
      router.replace("/login?redirect=%2Faccount");
    }
  }
  async function loadSessions() {
    try { const data = await apiFetch<{sessions:Session[];currentSessionId:string}>("/api/account/sessions"); setSessions(data.sessions); setCurrentSession(data.currentSessionId); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not load sessions"); }
  }
  useEffect(() => {
    let active = true;

    apiFetch<{user:Profile;addresses:Address[]}>("/api/account/profile")
      .then((data) => {
        if (!active) return;
        setProfile(data.user);
        setAddresses(data.addresses);
        setError("");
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

  function flash(message:string) { setNotice(message); setError(""); window.setTimeout(() => setNotice(""),3500); }
  async function submitProfile(e:FormEvent) {
    e.preventDefault(); if(!profile)return; setSaving(true);
    try { const data=await apiFetch<{user:Profile;addresses:Address[]}>("/api/account/profile",{method:"PATCH",body:JSON.stringify({name:profile.name,email:profile.email||"",phone:profile.phone,avatarUrl:profile.avatarUrl||""})}); setProfile(data.user); flash("Profile updated successfully."); window.dispatchEvent(new Event("premily_auth_change")); }
    catch(e){setError(e instanceof Error?e.message:"Unable to update profile.");} finally{setSaving(false);}
  }
  async function submitPassword(e:FormEvent) {
    e.preventDefault(); setSaving(true);
    try { await apiFetch<{revokedOtherSessions:number}>("/api/account/password",{method:"PATCH",body:JSON.stringify(passwords)}); setPasswords({currentPassword:"",newPassword:""}); flash("Password changed. Other sessions were signed out."); await loadSessions(); }
    catch(e){setError(e instanceof Error?e.message:"Unable to change password.");} finally{setSaving(false);}
  }
  async function submitAddress(e:FormEvent) {
    e.preventDefault(); setSaving(true);
    try {
      const url=addressEdit?"/api/account/addresses/"+addressEdit.id:"/api/account/addresses";
      await apiFetch(url,{method:addressEdit?"PATCH":"POST",body:JSON.stringify(addressForm)});
      setAddressOpen(false);setAddressEdit(null);setAddressForm({fullName:"",phoneNumber:"",district:"",thana:"",streetAddress:"",isDefault:false});await load();flash(addressEdit?"Address updated.":"Address added.");
    } catch(e){setError(e instanceof Error?e.message:"Unable to save address.");} finally{setSaving(false);}
  }
  async function removeAddress(id:string) {
    if(!window.confirm("Delete this delivery address?"))return;
    try{await apiFetch("/api/account/addresses/"+id,{method:"DELETE"});await load();flash("Address deleted.");}catch(e){setError(e instanceof Error?e.message:"Unable to delete address.");}
  }
  async function makeDefault(id:string) {
    try{await apiFetch("/api/account/addresses/"+id+"/default",{method:"PATCH"});await load();flash("Default address updated.");}catch(e){setError(e instanceof Error?e.message:"Unable to update default address.");}
  }
  async function savePreferences(patch:Partial<Profile>) {
    if(!profile)return; const previous=profile;setProfile({...profile,...patch});
    try{await apiFetch("/api/account/preferences",{method:"PATCH",body:JSON.stringify({emailOrderUpdates:patch.emailOrderUpdates,smsOrderUpdates:patch.smsOrderUpdates,marketingEmails:patch.marketingEmails})});flash("Preferences saved.");}
    catch(e){setProfile(previous);setError(e instanceof Error?e.message:"Unable to save preferences.");}
  }
  async function revokeSession(id:string) {
    try{await apiFetch("/api/account/sessions/"+id,{method:"DELETE"});await loadSessions();flash("Session signed out.");}catch(e){setError(e instanceof Error?e.message:"Unable to revoke session.");}
  }
  async function revokeOthers() {
    try{await apiFetch("/api/account/sessions/revoke-others",{method:"POST"});await loadSessions();flash("All other sessions signed out.");}catch(e){setError(e instanceof Error?e.message:"Unable to revoke sessions.");}
  }
  async function logout() {
    try{await apiFetch("/api/auth/logout",{method:"POST"});}catch{}
    localStorage.removeItem("premily_user");window.dispatchEvent(new Event("premily_auth_change"));router.replace("/login");
  }

  const tabs=[{id:"profile",label:"Personal info",icon:UserRound},{id:"addresses",label:"Addresses",icon:MapPin},{id:"security",label:"Security",icon:ShieldCheck},{id:"preferences",label:"Preferences",icon:Bell}];
  if(loading)return <main className="min-h-screen bg-cream grid place-items-center"><div className="flex items-center gap-3 text-sm text-muted"><LoaderCircle className="size-5 animate-spin text-deep"/>Loading your account…</div></main>;
  if(!profile)return null;

  return <main className="min-h-screen bg-cream px-4 py-8 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-6xl space-y-7">
      <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-muted transition hover:text-dark"><ArrowLeft className="size-4"/>Back to marketplace</Link>
      <header className="relative overflow-hidden rounded-3xl border border-gold/25 bg-gradient-to-br from-[#302720] via-[#211b17] to-[#171310] p-6 text-cream shadow-xl sm:p-9">
        <div className="pointer-events-none absolute -right-10 -top-24 size-72 rounded-full border border-gold/15"/><div className="pointer-events-none absolute -right-2 -top-16 size-56 rounded-full border border-gold/10"/>
        <p className="text-[10px] font-bold uppercase tracking-[.28em] text-light-gold">PREMILY · Your space</p>
        <h1 className="mt-3 font-serif text-3xl font-semibold sm:text-4xl">Account settings</h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-cream/65">Manage your personal details, delivery destinations and account security in one place.</p>
        <div className="mt-6 flex items-center gap-3">
          <div className="grid size-12 place-items-center overflow-hidden rounded-full border border-gold/50 bg-gold/15 text-lg font-bold text-light-gold">{profile.avatarUrl?<Image src={profile.avatarUrl} alt="" width={48} height={48} unoptimized className="size-full object-cover"/>:profile.name.slice(0,1).toUpperCase()}</div>
          <div><p className="font-semibold">{profile.name}</p><p className="text-xs text-cream/55">{profile.email||profile.phone} · {profile.role}</p></div>
        </div>
      </header>
      {(notice||error)&&<div role="status" className={notice?"rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800":"rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"}>{notice||error}</div>}
      <div className="grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-border-gold bg-white p-2 shadow-sm">
          <nav className="grid grid-cols-2 gap-1 sm:grid-cols-4 lg:grid-cols-1">{tabs.map(item=><button key={item.id} onClick={()=>{setTab(item.id);setError("");if(item.id==="security")void loadSessions();}} className={`flex items-center gap-2.5 rounded-xl px-3 py-3 text-left text-xs font-semibold transition ${tab===item.id?"bg-dark text-light-gold":"text-muted hover:bg-cream hover:text-dark"}`}><item.icon className="size-4"/>{item.label}</button>)}</nav>
          <div className="mt-2 border-t border-border-gold pt-2"><button onClick={logout} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-3 text-xs font-semibold text-rose-600 hover:bg-rose-50"><LogOut className="size-4"/>Sign out</button></div>
        </aside>
        <section className="min-w-0 rounded-2xl border border-border-gold bg-white p-5 shadow-sm sm:p-7">
          {tab==="profile"&&<><div className="mb-6"><h2 className="font-serif text-xl font-bold text-dark">Personal information</h2><p className="mt-1 text-xs text-muted">Keep your contact details current for order updates.</p></div><form onSubmit={submitProfile} className="space-y-5">
            <div className="flex items-center gap-4 rounded-2xl bg-cream/65 p-4"><div className="grid size-16 place-items-center overflow-hidden rounded-full border border-gold/50 bg-white text-xl font-bold text-deep">{profile.avatarUrl?<Image src={profile.avatarUrl} alt="Profile avatar" width={64} height={64} unoptimized className="size-full object-cover"/>:<UserRound/>}</div><div className="min-w-0 flex-1"><label className={labelClass}>Avatar image URL</label><div className="relative"><Camera className="absolute left-3 top-3 size-4 text-muted"/><input className={inputClass+" pl-9"} type="url" placeholder="https://example.com/avatar.jpg" value={profile.avatarUrl||""} onChange={e=>setProfile({...profile,avatarUrl:e.target.value||null})}/></div><p className="mt-1 text-[10px] text-muted">Use a publicly accessible image URL.</p></div></div>
            <div className="grid gap-4 sm:grid-cols-2"><div><label className={labelClass}>Full name</label><input required minLength={2} maxLength={100} className={inputClass} value={profile.name} onChange={e=>setProfile({...profile,name:e.target.value})}/></div><div><label className={labelClass}>Mobile number</label><input required pattern="01[3-9][0-9]{8}" className={inputClass} value={profile.phone} onChange={e=>setProfile({...profile,phone:e.target.value})}/></div><div className="sm:col-span-2"><label className={labelClass}>Email address</label><input type="email" className={inputClass} placeholder="you@example.com" value={profile.email||""} onChange={e=>setProfile({...profile,email:e.target.value||null})}/></div></div>
            <div className="flex justify-end"><button disabled={saving} className="gbtn inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-bold disabled:opacity-60"><Save className="size-4"/>{saving?"Saving…":"Save changes"}</button></div>
          </form></>}
          {tab==="addresses"&&<><div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-serif text-xl font-bold text-dark">Shipping addresses</h2><p className="mt-1 text-xs text-muted">Manage where your PREMILY orders should arrive.</p></div><button onClick={()=>{setAddressEdit(null);setAddressForm({fullName:profile.name,phoneNumber:profile.phone,district:"",thana:"",streetAddress:"",isDefault:addresses.length===0});setAddressOpen(true);}} className="gbtn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold"><Plus className="size-4"/>Add address</button></div>
            {addresses.length===0?<div className="rounded-2xl border border-dashed border-gold/50 bg-cream/40 p-10 text-center"><MapPin className="mx-auto size-8 text-deep"/><p className="mt-3 font-semibold text-dark">No saved addresses yet</p><p className="mt-1 text-xs text-muted">Add an address to make checkout faster.</p></div>:<div className="grid gap-3 sm:grid-cols-2">{addresses.map(address=><article key={address.id} className="rounded-2xl border border-border-gold p-4"><div className="flex items-start justify-between gap-2"><div><p className="font-semibold text-dark">{address.fullName}</p><p className="mt-1 text-xs text-muted">{address.phoneNumber}</p></div>{address.isDefault&&<span className="rounded-full bg-cream px-2.5 py-1 text-[10px] font-bold text-deep">Default</span>}</div><p className="mt-3 text-xs leading-relaxed text-dark">{address.streetAddress}, {address.thana}, {address.district}</p><div className="mt-4 flex flex-wrap gap-3 border-t border-border-gold pt-3 text-[11px] font-semibold"><button onClick={()=>{setAddressEdit(address);setAddressForm({fullName:address.fullName,phoneNumber:address.phoneNumber,district:address.district,thana:address.thana,streetAddress:address.streetAddress,isDefault:address.isDefault});setAddressOpen(true);}} className="text-deep hover:underline">Edit</button>{!address.isDefault&&<button onClick={()=>void makeDefault(address.id)} className="text-muted hover:text-dark">Make default</button>}<button onClick={()=>void removeAddress(address.id)} className="ml-auto inline-flex items-center gap-1 text-rose-600"><Trash2 className="size-3.5"/>Delete</button></div></article>)}</div>}
            {addressOpen&&<div className="fixed inset-0 z-50 grid place-items-center bg-dark/60 p-4 backdrop-blur-sm"><form onSubmit={submitAddress} className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-border-gold bg-white p-6 shadow-2xl"><div><h3 className="font-serif text-lg font-bold text-dark">{addressEdit?"Edit address":"Add delivery address"}</h3><p className="mt-1 text-xs text-muted">Bangladesh delivery details</p></div><div className="grid gap-3 sm:grid-cols-2">{[["fullName","Recipient name"],["phoneNumber","Phone number"],["district","District"],["thana","Thana / Upazila"]].map(([key,title])=><div key={key}><label className={labelClass}>{title}</label><input required className={inputClass} value={addressForm[key as keyof typeof addressForm] as string} onChange={e=>setAddressForm({...addressForm,[key]:e.target.value})}/></div>)}</div><div><label className={labelClass}>Street address / House / Road</label><textarea required minLength={5} className={inputClass} rows={3} value={addressForm.streetAddress} onChange={e=>setAddressForm({...addressForm,streetAddress:e.target.value})}/></div><label className="flex items-center gap-2 text-xs text-dark"><input type="checkbox" checked={addressForm.isDefault} onChange={e=>setAddressForm({...addressForm,isDefault:e.target.checked})}/>Set as default address</label><div className="flex justify-end gap-2"><button type="button" onClick={()=>setAddressOpen(false)} className="rounded-xl border border-border-gold px-4 py-2.5 text-xs font-semibold text-muted">Cancel</button><button disabled={saving} className="gbtn rounded-xl px-4 py-2.5 text-xs font-bold">{saving?"Saving…":"Save address"}</button></div></form></div>}
          </>}
          {tab==="security"&&<><div className="mb-6"><h2 className="font-serif text-xl font-bold text-dark">Security & sessions</h2><p className="mt-1 text-xs text-muted">Update your password and review devices signed in to your account.</p></div><form onSubmit={submitPassword} className="max-w-xl space-y-4 rounded-2xl bg-cream/55 p-4"><div className="flex items-center gap-2"><KeyRound className="size-4 text-deep"/><h3 className="text-sm font-bold text-dark">Change password</h3></div><div><label className={labelClass}>Current password</label><input required type="password" autoComplete="current-password" className={inputClass} value={passwords.currentPassword} onChange={e=>setPasswords({...passwords,currentPassword:e.target.value})}/></div><div><label className={labelClass}>New password</label><input required minLength={8} maxLength={128} type="password" autoComplete="new-password" className={inputClass} value={passwords.newPassword} onChange={e=>setPasswords({...passwords,newPassword:e.target.value})}/><p className="mt-1 text-[10px] text-muted">Use at least 8 characters.</p></div><button disabled={saving} className="gbtn rounded-xl px-4 py-2.5 text-xs font-bold disabled:opacity-60">{saving?"Updating…":"Update password"}</button></form><div className="mt-7"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-sm font-bold text-dark">Active sessions</h3><p className="mt-1 text-xs text-muted">Devices currently signed in to your account.</p></div><button onClick={()=>void revokeOthers()} className="text-xs font-semibold text-rose-600 hover:underline">Sign out other devices</button></div><div className="space-y-2">{sessions.map(session=><div key={session.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-border-gold p-3"><MonitorSmartphone className="size-5 text-deep"/><div className="min-w-0 flex-1"><p className="text-xs font-semibold text-dark">{session.userAgent||"Unknown device"} {session.id===currentSession&&<span className="ml-1 text-deep">· This device</span>}</p><p className="mt-1 text-[10px] text-muted">{session.ipAddress||"IP unavailable"} · Last active {new Date(session.lastActiveAt).toLocaleString()}</p></div>{session.id!==currentSession&&<button onClick={()=>void revokeSession(session.id)} className="text-[11px] font-semibold text-rose-600 hover:underline">Sign out</button>}</div>)}</div></div></>}
          {tab==="preferences"&&<><div className="mb-6"><h2 className="font-serif text-xl font-bold text-dark">Notifications & preferences</h2><p className="mt-1 text-xs text-muted">Choose which messages PREMILY may send you.</p></div><div className="divide-y divide-border-gold">{[{key:"emailOrderUpdates",title:"Email order updates",desc:"Order confirmations and delivery status by email."},{key:"smsOrderUpdates",title:"SMS order updates",desc:"Important order and delivery notifications by SMS."},{key:"marketingEmails",title:"Offers and inspiration",desc:"Product launches, offers and occasional updates."}].map(item=><label key={item.key} className="flex cursor-pointer items-center justify-between gap-4 py-5"><span><span className="block text-sm font-semibold text-dark">{item.title}</span><span className="mt-1 block text-xs text-muted">{item.desc}</span></span><input type="checkbox" className="size-5 accent-[#B8924B]" checked={Boolean(profile[item.key as keyof Profile])} onChange={e=>void savePreferences({[item.key]:e.target.checked})}/></label>)}</div><div className="mt-6 flex flex-wrap gap-3"><Link href="/account/orders" className="inline-flex items-center gap-2 rounded-xl border border-border-gold px-4 py-3 text-xs font-semibold text-dark hover:bg-cream"><ClipboardList className="size-4 text-deep"/>View order history</Link><Link href="/checkout" className="inline-flex items-center gap-2 rounded-xl border border-border-gold px-4 py-3 text-xs font-semibold text-dark hover:bg-cream"><Check className="size-4 text-deep"/>Checkout</Link></div></>}
        </section>
      </div>
      <p className="text-center text-[10px] text-muted">PREMILY · Your account, secured.</p>
    </div>
  </main>;
}
