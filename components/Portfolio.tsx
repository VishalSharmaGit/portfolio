'use client'
import {useEffect,useState} from 'react'
import {motion,AnimatePresence} from 'framer-motion'
import {Github,Linkedin,Youtube,Twitter,Mail,Download,Play,Copy,Check,X,ExternalLink,ChevronRight} from 'lucide-react'
import {sb} from '@/lib/supabase'
const CATS=['All','AI Agents','Workflow Automation','Full-Stack Apps']
const STACK:Record<string,string[]>={'AI & LLMs':['OpenAI','Claude','LangChain','RAG','Vector DBs','Agents/MCP'],'Automation':['n8n','Make','Zapier','Webhooks','Cron','APIs'],'Backend & DB':['Supabase','PostgreSQL','Node.js','Python','Redis','Docker'],'Frontend':['Next.js','React','TypeScript','Tailwind','Framer Motion']}
const SECTIONS=['hero','projects','timeline','contact']
const Wire=({on}:{on:boolean})=><div className="relative mx-auto h-16 w-px bg-white/10" aria-hidden>{on&&<motion.span className="absolute -left-[3px] h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" initial={{y:0}} animate={{y:64}} transition={{duration:.9,repeat:Infinity}}/>}</div>

export default function Portfolio(){
  const [p,setP]=useState<any>({}),[pr,setPr]=useState<any[]>([]),[ex,setEx]=useState<any[]>([]),[ed,setEd]=useState<any[]>([])
  const [cat,setCat]=useState('All'),[sel,setSel]=useState<any>(null),[tab,setTab]=useState('AI & LLMs'),[tour,setTour]=useState(-1),[copied,setCopied]=useState(false)
  const [form,setForm]=useState({name:'',email:'',message:''}),[sent,setSent]=useState('')
  const load=async()=>{const s=sb();const [a,b,c,d]=await Promise.all([s.from('profile').select('*').eq('id',1).single(),s.from('projects').select('*').order('created_at',{ascending:false}),s.from('experience').select('*').order('sort_order'),s.from('education').select('*').order('sort_order')]);setP(a.data||{});setPr(b.data||[]);setEx(c.data||[]);setEd(d.data||[])}
  useEffect(()=>{load();const ch=sb().channel('live').on('postgres_changes',{event:'*',schema:'public'},load).subscribe();return()=>{sb().removeChannel(ch)}},[])
  const runTour=()=>{let i=0;const go=()=>{setTour(i);document.getElementById(SECTIONS[i])?.scrollIntoView({behavior:'smooth',block:'center'});i++;if(i<SECTIONS.length)setTimeout(go,2200);else setTimeout(()=>setTour(-1),2200)};go()}
  const send=async(e:any)=>{e.preventDefault();const {error}=await sb().from('messages').insert(form);setSent(error?'Could not send. Try again.':'Message sent. I will reply soon.');if(!error)setForm({name:'',email:'',message:''})}
  const copy=()=>{navigator.clipboard.writeText(p.email||'');setCopied(true);setTimeout(()=>setCopied(false),1500)}
  const socials=[[Github,p.github],[Linkedin,p.linkedin],[Youtube,p.youtube],[Twitter,p.twitter],[Mail,p.email&&'mailto:'+p.email]] as any[]
  const list=pr.filter(x=>cat==='All'||x.category===cat)
  const ring=(i:number)=>tour===i?'ring-1 ring-emerald-400/60 shadow-[0_0_30px_-8px_#34d399]':''
  return <main className="mx-auto max-w-6xl px-4 py-10">
    <section id="hero" className={`grid gap-4 md:grid-cols-3 rounded-xl transition ${ring(0)}`}>
      <div className="card md:col-span-2 md:p-8">
        <span className="badge inline-flex items-center gap-2"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400"/>Status: {p.status||'Ready to Deploy'}</span>
        <h1 className="mt-5 text-4xl font-bold tracking-tight md:text-6xl">{p.name}</h1>
        <p className="mt-2 font-mono text-cyan-400">{p.role}</p>
        <p className="mt-4 max-w-xl text-zinc-300">{p.headline}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <button onClick={runTour} className="btn btn-p"><Play size={14}/>Run System Tour</button>
          {p.resume_url&&<a href={p.resume_url} target="_blank" className="btn"><Download size={14}/>Resume</a>}
        </div>
      </div>
      <div className="card flex flex-col justify-between"><p className="text-sm text-zinc-400">{p.bio}</p>
        <div className="mt-4 flex gap-2">{socials.map(([I,u],i)=>u?<a key={i} href={u} target="_blank" aria-label="social link" className="btn !p-2 hover:text-violet-400"><I size={16}/></a>:null)}</div></div>
    </section>
    <Wire on={tour===0}/>
    <section id="projects" className={`rounded-xl transition ${ring(1)}`}>
      <div className="flex flex-wrap gap-2">{CATS.map(c=><button key={c} onClick={()=>setCat(c)} className={`btn font-mono ${cat===c?'!border-violet-400 !text-violet-300':''}`}>{c}</button>)}</div>
      <div className="relative mt-4 border-l border-dashed border-violet-400/40 pl-6 md:pl-10">
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((x,i)=><motion.button layout key={x.id} onClick={()=>setSel(x)} className="card relative text-left hover:border-emerald-400/50">
            <span className="absolute -left-6 top-1/2 h-px w-6 bg-violet-400/40 md:-left-10 md:w-10"/><span className="absolute -left-[5px] top-1/2 h-2 w-2 -translate-x-full rounded-full bg-violet-400 md:-left-[5px]"/>
            <span className="badge">{x.category}</span><h3 className="mt-3 text-lg font-semibold">{x.title}</h3><p className="mt-1 line-clamp-2 text-sm text-zinc-400">{x.summary}</p>
            <p className="mt-3 font-mono text-sm text-emerald-400">{x.impact}</p></motion.button>)}
          {!list.length&&<p className="text-sm text-zinc-500">No projects in this category yet.</p>}
        </div></div>
    </section>
    <Wire on={tour===1}/>
    <section id="timeline" className={`grid gap-4 md:grid-cols-2 rounded-xl transition ${ring(2)}`}>
      <div className="card"><h2 className="mb-4 font-semibold">Experience</h2><div className="space-y-5 border-l border-white/10 pl-4">
        {ex.map(e=><div key={e.id} className="relative"><span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-cyan-400"/><p className="font-medium">{e.title} <span className="text-zinc-400">at {e.company}</span></p>
          <p className="font-mono text-xs text-zinc-500">{e.start_date} – {e.end_date||'Present'} · {e.location}</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-zinc-300">{(e.bullets||[]).map((b:string,i:number)=><li key={i}>{b}</li>)}</ul></div>)}</div></div>
      <div className="card"><h2 className="mb-4 font-semibold">Education & Certifications</h2><div className="space-y-3">
        {ed.map(e=><div key={e.id} className="rounded-lg border border-white/10 p-3"><p className="font-medium">{e.degree}</p><p className="text-sm text-zinc-400">{e.institution} · <span className="font-mono">{e.year}</span></p>
          <div className="mt-2 flex flex-wrap gap-1">{(e.highlights||[]).map((h:string,i:number)=><span key={i} className="badge">{h}</span>)}</div></div>)}</div></div>
    </section>
    <Wire on={tour===2}/>
    <section id="contact" className={`grid gap-4 md:grid-cols-2 rounded-xl transition ${ring(3)}`}>
      <div className="card font-mono text-sm"><div className="mb-3 flex flex-wrap gap-2">{Object.keys(STACK).map(t=><button key={t} onClick={()=>setTab(t)} className={`btn ${tab===t?'!border-cyan-400 !text-cyan-300':''}`}>{t}</button>)}</div>
        <p className="text-zinc-500">$ stack --list "{tab}"</p>{STACK[tab].map(s=><p key={s} className="text-emerald-400">› {s}</p>)}<p className="animate-pulse text-zinc-500">▍</p></div>
      <form onSubmit={send} className="card space-y-3"><h2 className="font-semibold">Contact</h2>
        <button type="button" onClick={copy} className="btn w-full justify-between font-mono">{p.email}{copied?<Check size={14}/>:<Copy size={14}/>}</button>
        <input required className="inp" placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>
        <input required type="email" className="inp" placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
        <textarea required rows={4} className="inp" placeholder="What are you building?" value={form.message} onChange={e=>setForm({...form,message:e.target.value})}/>
        <button className="btn btn-p">Send message</button><p className="text-sm text-zinc-400" role="status">{sent}</p></form>
    </section>
    <AnimatePresence>{sel&&<><motion.div className="fixed inset-0 z-40 bg-black/60" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setSel(null)}/>
      <motion.aside className="fixed right-0 top-0 z-50 h-full w-full max-w-md overflow-y-auto border-l border-white/10 bg-[#18181b] p-6" initial={{x:'100%'}} animate={{x:0}} exit={{x:'100%'}} transition={{type:'spring',damping:30,stiffness:300}}>
        <button onClick={()=>setSel(null)} aria-label="Close" className="btn float-right !p-2"><X size={14}/></button>
        <span className="badge">{sel.category}</span><h2 className="mt-3 text-2xl font-semibold">{sel.title}</h2>
        {sel.image_url&&<img src={sel.image_url} alt={sel.title} className="mt-4 rounded-lg border border-white/10"/>}
        <p className="mt-4 text-sm text-zinc-300">{sel.summary}</p><p className="mt-3 font-mono text-emerald-400">{sel.impact}</p>
        <h3 className="mb-2 mt-6 text-sm text-zinc-400">Architecture</h3>
        <div className="space-y-1">{[['Trigger',sel.flow_trigger,'emerald'],['AI / Logic',sel.flow_logic,'violet'],['Database / Action',sel.flow_output,'cyan']].map(([l,v,c]:any,i)=><div key={l}>{i>0&&<div className="ml-6 h-4 w-px bg-white/20"/>}<div className="rounded-lg border border-white/10 p-3"><p className={`font-mono text-xs text-${c}-400`}>{l}</p><p className="text-sm">{v}</p></div></div>)}</div>
        <div className="mt-4 flex flex-wrap gap-1">{(sel.tech||[]).map((t:string)=><span key={t} className="badge">{t}</span>)}</div>
        <div className="mt-6 flex gap-2">{sel.live_url&&<a href={sel.live_url} target="_blank" className="btn btn-p"><ExternalLink size={14}/>Live demo</a>}{sel.github_url&&<a href={sel.github_url} target="_blank" className="btn"><Github size={14}/>Source</a>}</div>
      </motion.aside></>}</AnimatePresence>
  </main>}
