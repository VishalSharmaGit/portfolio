'use client'
import {useState} from 'react'
import {sb} from '@/lib/supabase'
export default function Login(){
  const [email,setE]=useState(''),[password,setP]=useState(''),[err,setErr]=useState('')
  const go=async(e:any)=>{e.preventDefault();const {error}=await sb().auth.signInWithPassword({email,password});if(error)setErr(error.message);else location.href='/admin'}
  return <main className="grid min-h-screen place-items-center p-4"><form onSubmit={go} className="card w-full max-w-sm space-y-3"><h1 className="text-xl font-semibold">Admin sign in</h1>
    <input className="inp" type="email" required placeholder="Email" value={email} onChange={e=>setE(e.target.value)}/>
    <input className="inp" type="password" required placeholder="Password" value={password} onChange={e=>setP(e.target.value)}/>
    <button className="btn btn-p w-full justify-center">Sign in</button><p className="text-sm text-red-400" role="alert">{err}</p></form></main>}
