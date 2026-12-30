import React,{createContext,useContext,useState,useEffect} from 'react'
import {db,profile} from '../api/apiClient'
const AuthContext=createContext(null)
export const useAuth=()=>useContext(AuthContext)
export function AuthProvider({children}){
 const [user,setUser]=useState(null),[loading,wait]=useState(true)
 useEffect(()=>{
  let live=true
  const {data:{subscription}}=db.auth.onAuthStateChange((event,session)=>{
   if(!session){setUser(null);wait(false);return}
   setTimeout(()=>profile().then(u=>{if(live)setUser(u)}).catch(()=>setUser(null)).finally(()=>wait(false)),0)
  })
  return ()=>{live=false;subscription.unsubscribe()}
 },[])
 async function logout(){await db.auth.signOut({scope:'local'});setUser(null);location.reload()}
 return <AuthContext.Provider value={{user,role:user?.role||'guest',loading,logout}}>{children}</AuthContext.Provider>
}
