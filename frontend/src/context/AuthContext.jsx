import { createContext, useContext, useMemo, useState } from 'react';
const AuthContext=createContext(null);
export function AuthProvider({children}){const [user,setUser]=useState(()=>JSON.parse(localStorage.getItem('pp_user')||'null'));const value=useMemo(()=>({user,setUser,logout(){localStorage.removeItem('pp_token');localStorage.removeItem('pp_user');setUser(null);}}),[user]);return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>}
export const useAuth=()=>useContext(AuthContext);
