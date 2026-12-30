import React,{useState} from 'react'
import {createClient} from '@supabase/supabase-js'
const {VITE_SUPABASE_URL:url,VITE_SUPABASE_PUBLISHABLE_KEY:key}=import.meta.env
export const db=url&&key?createClient(url,key):null
export function Login({demo}:{demo:boolean}){
 const [open,toggle]=useState(false),[msg,set]=useState('')
 if(!db)return <small>Offline preview</small>
 if(!demo)return <button onClick={async()=>{await db.auth.signOut({scope:'local'});location.reload()}}>Sign out</button>
 return <div><button onClick={()=>toggle(!open)}>{open?'Close':'Sign in with email'}</button>
 {open&&<form onSubmit={async e=>{
 e.preventDefault()
 const email=String(new FormData(e.currentTarget).get('email')).trim()
 set('Sending…')
 const {error}=await db.auth.signInWithOtp({email,options:{emailRedirectTo:location.origin+'/'}})
 set(error?error.message:'Check your email for a sign-in link.')
 }}><label>Email<input name="email" type="email" required autoComplete="email"/></label><button>Send sign-in link</button><p role="status">{msg}</p></form>}</div>
}
