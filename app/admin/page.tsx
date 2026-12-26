'use client'
import {useEffect,useState} from 'react'
import {sb} from '@/lib/supabase'
type F={k:string,l:string,t?:'area'|'list'|'img'|'sel',o?:string[]}
const PROJ:F[]=[{k:'title',l:'Title'},{k:'category',l:'Category',t:'sel',o:['AI Agents','Workflow Automation','Full-Stack Apps']},{k:'summary',l:'Summary',t:'area'},{k:'impact',l:'Impact metric (e.g. 90% faster response)'},{k:'flow_trigger',l:'Flow: Trigger'},{k:'flow_logic',l:'Flow: AI / Processing'},{k:'flow_output',l:'Flow: Output'},{k:'tech',l:'Tech stack (comma separated)',t:'list'},{k:'live_url',l:'Live URL'},{k:'github_url',l:'GitHub URL'},{k:'image_url',l:'Screenshot',t:'img'}]
const EXP:F[]=[{k:'title',l:'Job title'},{k:'company',l:'Company'},{k:'location',l:'Location'},{k:'start_date',l:'Start date'},{k:'end_date',l:'End date (blank = present)'},{k:'bullets',l:'Impact bullets (one per line)',t:'list'},{k:'sort_order',l:'Display order'}]
const EDU:F[]=[{k:'degree',l:'Degree / certification'},{k:'institution',l:'Institution'},{k:'year',l:'Year'},{k:'highlights',l:'Highlights (comma separated)',t:'list'},{k:'sort_order',l:'Display order'}]
const PRO:F[]=[{k:'name',l:'Name'},{k:'role',l:'Role'},{k:'headline',l:'Hero headline'},{k:'bio',l:'Bio',t:'area'},{k:'status',l:'Availability status'},{k:'resume_url',l:'Resume PDF link'},{k:'github',l:'GitHub URL'},{k:'linkedin',l:'LinkedIn URL'},{k:'youtube',l:'YouTube URL'},{k:'twitter',l:'X / Twitter URL'},{k:'email',l:'Email'}]
const toForm=(fs:F[],r:any)=>Object.fromEntries(fs.map(f=>[f.k,f.t==='list'?(r?.[f.k]||[]).join('\n'):r?.[f.k]??'']))
const toRow=(fs:F[],v:any)=>Object.fromEntries(fs.map(f=>[f.k,f.t==='list'?String(v[f.k]).split(/[\n,]/).map(s=>s.trim()).filter(Boolean):f.k==='sort_order'?Number(v[f.k])||0:v[f.k]===''?null:v[f.k]]))

function Form({fs,v,set,onSave,onCancel}:any){
  const up=async(k:string,file:File)=>{const path=`${Date.now()}-${file.name}`;const {error}=await sb().storage.from('project-images').upload(path,file);if(error)return alert(error.message);set({...v,[k]:sb().storage.from('project-images').getPublicUrl(path).data.publicUrl})}
  return <div className="card space-y-3">{fs.map((f:F)=><label key={f.k} className="block text-sm"><span className="text-zinc-400">{f.l}</span>
    {f.t==='area'||f.t==='list'?<textarea rows={f.t==='list'?4:3} className="inp mt-1" value={v[f.k]} onChange={e=>set({...v,[f.k]:e.target.value})}/>
    :f.t==='sel'?<select className="inp mt-1" value={v[f.k]} onChange={e=>set({...v,[f.k]:e.target.value})}>{f.o!.map(o=><option key={o}>{o}</option>)}</select>
    :f.t==='img'?<div className="mt-1 flex items-center gap-3">{v[f.k]&&<img src={v[f.k]} alt="" className="h-12 rounded"/>}<input type="file" accept="image/*" onChange={e=>e.target.files?.[0]&&up(f.k,e.target.files[0])}/></div>
    :<input className="inp mt-1" value={v[f.k]} onChange={e=>set({...v,[f.k]:e.target.value})}/>}</label>)}
    <div className="flex gap-2"><button onClick={onSave} className="btn btn-p">Save changes</button>{onCancel&&<button onClick={onCancel} className="btn">Cancel</button>}</div></div>}

function Manager({table,fs,label,sub,order}:any){
  const [rows,setRows]=useState<any[]>([]),[v,setV]=useState<any>(null),[id,setId]=useState<string|null>(null)
  const load=async()=>{const {data}=await sb().from(table).select('*').order(order.k,{ascending:order.a});setRows(data||[])}
  useEffect(()=>{load()},[table])
  const save=async()=>{const row=toRow(fs,v);const {error}=id?await sb().from(table).update(row).eq('id',id):await sb().from(table).insert(row);if(error)return alert(error.message);setV(null);setId(null);load()}
  const del=async(r:any)=>{if(confirm('Delete this item? This cannot be undone.')){await sb().from(table).delete().eq('id',r.id);load()}}
  if(v)return <Form fs={fs} v={v} set={setV} onSave={save} onCancel={()=>{setV(null);setId(null)}}/>
  return <div className="space-y-2"><button className="btn btn-p" onClick={()=>setV(toForm(fs,{category:'AI Agents'}))}>Add {label}</button>
    {rows.map(r=><div key={r.id} className="card flex items-center justify-between !p-3"><div><p>{r[fs[0].k]}</p><p className="text-xs text-zinc-500">{r[sub]}</p></div>
      <div className="flex gap-2"><button className="btn" onClick={()=>{setId(r.id);setV(toForm(fs,r))}}>Edit</button><button className="btn text-red-400" onClick={()=>del(r)}>Delete</button></div></div>)}
    {!rows.length&&<p className="text-sm text-zinc-500">Nothing here yet. Add your first {label}.</p>}</div>}

function Profile(){const [v,setV]=useState<any>(null);useEffect(()=>{sb().from('profile').select('*').eq('id',1).single().then(({data}:any)=>setV(toForm(PRO,data)))},[])
  if(!v)return null;return <Form fs={PRO} v={v} set={setV} onSave={async()=>{const {error}=await sb().from('profile').upsert({id:1,...toRow(PRO,v)});alert(error?error.message:'Profile updated.')}}/>}

function Inbox(){const [m,setM]=useState<any[]>([])
  const load=async()=>{const {data}=await sb().from('messages').select('*').order('created_at',{ascending:false});setM(data||[])};useEffect(()=>{load()},[])
  const mark=async(id:string,status:string)=>{await sb().from('messages').update({status}).eq('id',id);load()}
  return <div className="space-y-2">{m.map(x=><div key={x.id} className={`card ${x.status==='unread'?'!border-emerald-400/50':''}`}><div className="flex justify-between"><p className="font-medium">{x.name} <a className="font-mono text-sm text-cyan-400" href={`mailto:${x.email}`}>{x.email}</a></p><span className="badge">{x.status}</span></div>
    <p className="mt-2 whitespace-pre-wrap text-sm text-zinc-300">{x.message}</p><div className="mt-3 flex gap-2"><button className="btn" onClick={()=>mark(x.id,'read')}>Mark read</button><button className="btn" onClick={()=>mark(x.id,'archived')}>Archive</button></div></div>)}
    {!m.length&&<p className="text-sm text-zinc-500">No messages yet.</p>}</div>}

function Overview(){const [c,setC]=useState<any>({})
  useEffect(()=>{(async()=>{const n=async(t:string,f?:any)=>{let q=sb().from(t).select('*',{count:'exact',head:true});if(f)q=q.eq('status','unread');return (await q).count??0}
    setC({Projects:await n('projects'),Experience:await n('experience'),Education:await n('education'),'Unread messages':await n('messages',1)})})()},[])
  return <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{Object.entries(c).map(([k,x]:any)=><div key={k} className="card"><p className="font-mono text-3xl text-emerald-400">{x}</p><p className="text-sm text-zinc-400">{k}</p></div>)}</div>}

export default function Admin(){
  const tabs=['Overview','Projects','Experience','Education','Profile','Messages'],[t,setT]=useState('Overview')
  return <main className="mx-auto max-w-4xl p-4"><div className="mb-6 flex flex-wrap items-center gap-2">{tabs.map(x=><button key={x} onClick={()=>setT(x)} className={`btn ${t===x?'!border-emerald-400 !text-emerald-300':''}`}>{x}</button>)}
    <button className="btn ml-auto" onClick={async()=>{await sb().auth.signOut();location.href='/admin/login'}}>Sign out</button></div>
    {t==='Overview'&&<Overview/>}
    {t==='Projects'&&<Manager table="projects" fs={PROJ} label="project" sub="category" order={{k:'created_at',a:false}}/>}
    {t==='Experience'&&<Manager table="experience" fs={EXP} label="role" sub="company" order={{k:'sort_order',a:true}}/>}
    {t==='Education'&&<Manager table="education" fs={EDU} label="entry" sub="institution" order={{k:'sort_order',a:true}}/>}
    {t==='Profile'&&<Profile/>}{t==='Messages'&&<Inbox/>}</main>}
