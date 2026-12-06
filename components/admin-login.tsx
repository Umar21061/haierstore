"use client";
import { useState } from "react";
import { LockKeyhole, ArrowRight } from "lucide-react";
export default function AdminLogin(){
 const [email,setEmail]=useState("admin@electronicsstore.pk"),[password,setPassword]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");const r=await fetch("/api/admin/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password})});const d=await r.json();setBusy(false);if(!r.ok){setError(d.error||"Login failed");return;}location.href="/admin/dashboard";}
 return <main className="login-page"><form className="login-card" onSubmit={submit}><a className="brand" href="/"><span className="brand-mark">D</span><span>THE DIGITAL HUB<span className="brand-light">HAIER STORE</span><small>ADMINISTRATION</small></span></a><div className="login-icon"><LockKeyhole/></div><h1>Welcome back</h1><p>Sign in to manage your Haier store.</p><label>Email address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter admin password"/></label>{error&&<div className="form-error">{error}</div>}<button className="primary-button full" disabled={busy}>{busy?"Signing in...":"Sign in to dashboard"} <ArrowRight size={16}/></button><a className="back-link center" href="/">← Back to store</a></form></main>
}
