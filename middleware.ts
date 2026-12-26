import {createServerClient} from '@supabase/ssr'
import {NextResponse,type NextRequest} from 'next/server'
export async function middleware(req:NextRequest){
  const res=NextResponse.next({request:req})
  const s=createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,{cookies:{getAll:()=>req.cookies.getAll(),setAll:c=>c.forEach(({name,value,options})=>res.cookies.set(name,value,options))}})
  const {data:{user}}=await s.auth.getUser()
  const login=req.nextUrl.pathname==='/admin/login'
  if(!user&&!login)return NextResponse.redirect(new URL('/admin/login',req.url))
  if(user&&login)return NextResponse.redirect(new URL('/admin',req.url))
  return res
}
export const config={matcher:['/admin/:path*']}
