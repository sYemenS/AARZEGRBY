
'use client';

import React, { useState, useEffect } from 'react';
import { useAuth, useFirestore } from '@/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendEmailVerification, 
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Mail, Lock, User, ShieldCheck, Heart, HardHat, Loader2, AlertCircle, RefreshCw, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { UserRole } from '@/lib/store';

export function AuthScreen() {
  const auth = useAuth();
  const db = useFirestore();
  const { toast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'login' | 'signup' | 'role_selection' | 'verify_pending'>('login');
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        await user.reload();
        if (user.emailVerified) {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (!userDoc.exists() && mode !== 'role_selection') {
            setMode('role_selection');
          }
        } else {
          setMode('verify_pending');
        }
      }
    });
    return () => unsub();
  }, [auth, db, mode]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setLoading(true);
    setError(null);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      if (!user.emailVerified) {
        setMode('verify_pending');
        setLoading(false);
        return;
      }
    } catch (err: any) {
      console.error(err);
      setError('خطأ في بيانات الدخول. تأكد من صحة البريد وكلمة السر.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;
    setLoading(true);
    setError(null);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await sendEmailVerification(userCredential.user);
      setMode('verify_pending');
      toast({ title: 'تم إرسال رابط التفعيل', description: 'يرجى مراجعة بريدك الإلكتروني لتفعيل الحساب.' });
    } catch (err: any) {
      console.error(err);
      setError('فشل إنشاء الحساب. قد يكون البريد مستخدماً مسبقاً.');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleSelection = async () => {
    if (!auth?.currentUser || !db || !selectedRole) return;
    setLoading(true);
    try {
      await setDoc(doc(db, 'users', auth.currentUser.uid), {
        email: auth.currentUser.email,
        role: selectedRole,
        createdAt: new Date().toISOString()
      });
      window.location.reload();
    } catch (err) {
      console.error(err);
      toast({ variant: 'destructive', title: 'خطأ', description: 'فشل إكمال الملف الشخصي.' });
    } finally {
      setLoading(false);
    }
  };

  if (mode === 'verify_pending') {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-8 animate-in fade-in">
        <div className="w-24 h-24 bg-amber-50 rounded-full flex items-center justify-center border-4 border-amber-100">
          <Mail className="w-12 h-12 text-amber-600" />
        </div>
        <div className="space-y-3">
          <h2 className="text-2xl font-bold text-primary">تحقق من بريدك الإلكتروني</h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            لقد أرسلنا رابط تفعيل إلى بريدك الإلكتروني.<br/>
            <strong>لن تتمكن من دخول ARZEGRBY إلا بعد التفعيل.</strong>
          </p>
        </div>
        <div className="w-full space-y-3">
          <Button 
            className="w-full h-14 rounded-2xl ehsan-gradient font-bold shadow-lg"
            onClick={() => window.location.reload()}
          >
            <RefreshCw className="w-5 h-5 ml-2" /> لقد فعلت حسابي، أدخلني الآن
          </Button>
          <Button 
            variant="outline" 
            className="w-full h-14 rounded-2xl border-slate-200"
            onClick={() => {
              signOut(auth!);
              setMode('login');
            }}
          >
            العودة لتسجيل الدخول
          </Button>
        </div>
      </div>
    );
  }

  if (mode === 'role_selection') {
    return (
      <div className="flex-1 flex flex-col p-8 space-y-8 justify-center max-w-sm mx-auto w-full">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-primary">تم التفعيل بنجاح!</h2>
          <p className="text-sm text-muted-foreground">اختر دورك في مجتمع ARZEGRBY</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {[
            { id: 'citizen', label: 'مواطن', icon: User, desc: 'رصد المشاكل' },
            { id: 'donor', label: 'داعم', icon: Heart, desc: 'تمويل الأثر' },
            { id: 'contractor', label: 'مقاول', icon: HardHat, desc: 'تنفيذ جاد' },
            { id: 'admin', label: 'مشرف', icon: ShieldCheck, desc: 'إدارة النظام' },
          ].map((role) => (
            <button
              key={role.id}
              onClick={() => setSelectedRole(role.id as UserRole)}
              className={`flex flex-col items-center gap-3 p-5 bg-white rounded-3xl border transition-all text-center ${
                selectedRole === role.id ? 'border-primary ring-4 ring-primary/10 bg-primary/5' : 'border-slate-100 shadow-sm'
              }`}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${selectedRole === role.id ? 'bg-primary text-white' : 'bg-muted text-primary'}`}>
                <role.icon className="w-6 h-6" />
              </div>
              <div>
                <span className="block font-bold text-xs">{role.label}</span>
                <span className="text-[9px] text-muted-foreground">{role.desc}</span>
              </div>
            </button>
          ))}
        </div>
        <Button 
          className="w-full h-14 rounded-2xl ehsan-gradient font-bold shadow-xl"
          disabled={!selectedRole || loading}
          onClick={handleRoleSelection}
        >
          {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'بدء التجربة'}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#f8f9fa] p-8">
      <div className="flex-1 flex flex-col justify-center gap-10 max-w-sm mx-auto w-full">
        <div className="text-center space-y-4">
          <div className="w-24 h-24 ehsan-gradient rounded-[2.5rem] flex items-center justify-center text-white text-5xl font-bold shadow-2xl mx-auto transform -rotate-6">
            A
          </div>
          <div className="space-y-1">
            <h1 className="text-3xl font-headline font-bold text-primary uppercase tracking-tighter">ARZEGRBY</h1>
            <p className="text-muted-foreground text-sm font-medium">إعمار وبنيان .. مجتمع يتشارك العطاء</p>
          </div>
        </div>

        <form onSubmit={mode === 'login' ? handleLogin : handleSignup} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase mr-1 tracking-widest text-primary">البريد الإلكتروني</Label>
              <div className="relative">
                <Mail className="absolute right-4 top-4 w-4 h-4 text-muted-foreground" />
                <Input 
                  type="email" 
                  required
                  placeholder="name@example.com" 
                  className="pr-11 h-14 bg-white rounded-2xl border-none shadow-sm focus-visible:ring-primary"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase mr-1 tracking-widest text-primary">كلمة السر</Label>
              <div className="relative">
                <Lock className="absolute right-4 top-4 w-4 h-4 text-muted-foreground" />
                <Input 
                  type="password" 
                  required
                  placeholder="••••••••" 
                  className="pr-11 h-14 bg-white rounded-2xl border-none shadow-sm focus-visible:ring-primary"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-600 text-xs bg-red-50 p-3 rounded-xl border border-red-100">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Button 
            type="submit"
            className="w-full h-14 text-lg font-bold ehsan-gradient shadow-xl rounded-2xl"
            disabled={loading}
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : (mode === 'login' ? 'دخول آمن' : 'إنشاء حساب ARZEGRBY')}
          </Button>

          <Button 
            variant="ghost" 
            className="w-full text-xs hover:bg-transparent text-muted-foreground"
            type="button"
            onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
          >
            {mode === 'login' ? 'ليس لديك حساب؟ انضم للمجتمع الآن' : 'لديك حساب بالفعل؟ سجل دخولك'}
          </Button>
        </form>
      </div>
    </div>
  );
}
