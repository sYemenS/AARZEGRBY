
'use client';

import React, { useState, useEffect } from 'react';
import { useBinaaStore, UserRole } from '@/lib/store';
import { useUser, useFirestore, useAuth } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { CitizenDashboard } from '@/components/dashboard/CitizenDashboard';
import { AdminDashboard } from '@/components/dashboard/AdminDashboard';
import { DonorDashboard } from '@/components/dashboard/DonorDashboard';
import { ContractorDashboard } from '@/components/dashboard/ContractorDashboard';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { Button } from '@/components/ui/button';
import { LogOut, Bell, Menu, Loader2, Home as HomeIcon, LayoutDashboard, Search } from 'lucide-react';

export default function Home() {
  const { user, loading: authLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [checkingRole, setCheckingRole] = useState(true);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    async function fetchRole() {
      if (user && db && user.emailVerified) {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setUserRole(docSnap.data().role as UserRole);
        }
      }
      setCheckingRole(false);
    }
    if (user) fetchRole();
    else {
      setUserRole(null);
      setCheckingRole(false);
    }
  }, [user, db]);

  if (!isMounted || authLoading || (user && user.emailVerified && checkingRole)) {
    return (
      <div className="flex-1 flex items-center justify-center bg-white min-h-screen">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <p className="text-xs font-bold text-primary animate-pulse tracking-widest uppercase">ARZEGRBY LOADING</p>
        </div>
      </div>
    );
  }

  if (!user || !user.emailVerified) {
    return <AuthScreen />;
  }

  if (!userRole) {
    return <AuthScreen />; // Should trigger role selection in AuthScreen logic
  }

  return (
    <div className="flex-1 flex flex-col bg-[#fcfcfc] min-h-screen font-body">
      <header className="px-6 py-5 bg-white border-b flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 ehsan-gradient rounded-[1.2rem] flex items-center justify-center text-white shadow-xl transform rotate-3">
            <span className="font-headline font-black text-2xl">A</span>
          </div>
          <div>
            <h1 className="font-headline text-xl font-black text-primary leading-none uppercase tracking-tighter">ARZEGRBY</h1>
            <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest mt-1">Infrastructure Hub</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="rounded-2xl text-primary bg-primary/5 hover:bg-primary/10">
            <Bell className="w-5 h-5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => auth && signOut(auth)}
            className="rounded-2xl text-muted-foreground hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-28">
        {userRole === 'citizen' && <CitizenDashboard />}
        {userRole === 'admin' && <AdminDashboard />}
        {userRole === 'donor' && <DonorDashboard />}
        {userRole === 'contractor' && <ContractorDashboard />}
      </main>

      <nav className="h-22 bg-white/90 backdrop-blur-xl border-t flex items-center justify-around px-10 fixed bottom-0 left-0 right-0 max-w-md mx-auto z-40 rounded-t-[2.5rem] shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
        <button className="flex flex-col items-center gap-2 text-primary">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shadow-inner transition-transform active:scale-90">
            <HomeIcon className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest">الرئيسية</span>
        </button>
        <button className="flex flex-col items-center gap-2 text-muted-foreground opacity-40">
          <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center">
            <Search className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest">استكشاف</span>
        </button>
        <button className="flex flex-col items-center gap-2 text-muted-foreground opacity-40">
          <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center">
            <LayoutDashboard className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest">نشاطي</span>
        </button>
      </nav>
    </div>
  );
}
