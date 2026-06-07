
'use client';

import React, { useState } from 'react';
import { useBinaaStore, DamageReport } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { HardHat, ShieldCheck, Construction, ClipboardList, Info, AlertTriangle, Wallet } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function ContractorDashboard() {
  const { reports, payGuarantee } = useBinaaStore();
  const { toast } = useToast();
  const [selectedProject, setSelectedProject] = useState<DamageReport | null>(null);

  const claimable = reports.filter(r => r.status === 'fully_funded' && !r.contractorId);
  const myProjects = reports.filter(r => r.contractorId === 'demo_contractor');

  const handleClaim = (project: DamageReport) => {
    setSelectedProject(project);
  };

  const confirmClaim = (id: string) => {
    payGuarantee(id);
    toast({ title: "تم دفع الضمان وقبول المشروع", description: "تم خصم قيمة التأمين (80%) من حسابكم الضماني. بالتوفيق في التنفيذ." });
    setSelectedProject(null);
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-headline text-2xl font-bold text-primary">بوابة المقاولين</h2>
          <p className="text-muted-foreground text-sm">أهلاً بك، مؤسسة التعمير الموثقة</p>
        </div>
        <div className="w-14 h-14 bg-secondary/10 rounded-2xl flex items-center justify-center border border-secondary/20 shadow-inner">
          <HardHat className="w-8 h-8 text-secondary" />
        </div>
      </div>

      <div className="p-4 bg-red-50 rounded-2xl border border-red-100 flex gap-4 items-start">
        <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-1" />
        <p className="text-xs text-red-800 leading-relaxed font-medium">
          <strong>تنبيه الجدية:</strong> يُشترط دفع تأمين مالي بنسبة 80% من قيمة المشروع قبل البدء. في حال الانسحاب أو الإخلال بالمواصفات، سيتم مصادرة التأمين فوراً.
        </p>
      </div>

      <div className="space-y-6">
        <h3 className="font-bold text-sm flex items-center gap-2 text-primary">
          <Construction className="w-4 h-4" /> مشاريع جاهزة للتنفيذ
        </h3>
        {claimable.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-[2rem] border-2 border-dashed border-slate-100 shadow-sm">
            <p className="text-muted-foreground text-sm">لا توجد مشاريع مكتملة التمويل حالياً.</p>
          </div>
        ) : (
          claimable.map(project => (
            <Card 
              key={project.id} 
              className="overflow-hidden border-none card-shadow cursor-pointer group"
              onClick={() => handleClaim(project)}
            >
              <div className="flex">
                <div className="w-32 h-32 flex-shrink-0 relative overflow-hidden">
                  <img src={project.photoUrl} alt="project" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                </div>
                <div className="flex-1 p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center">
                      <h4 className="font-bold text-sm text-primary">{project.projectType}</h4>
                      <Badge variant="secondary" className="bg-green-50 text-green-700 text-[8px] font-bold">جاهز للتعاقد</Badge>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1 line-clamp-1">{project.location.address}</p>
                  </div>
                  <div className="flex justify-between items-end">
                    <div className="space-y-0.5">
                      <p className="text-[9px] text-muted-foreground uppercase font-bold">قيمة العقد</p>
                      <p className="text-xl font-bold text-secondary">{project.repairCost.toLocaleString()} <span className="text-[10px]">ريال</span></p>
                    </div>
                    <Button size="sm" className="h-9 rounded-xl px-4 font-bold text-[10px] ehsan-gradient shadow-lg">دراسة العرض</Button>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {selectedProject && (
        <div className="fixed inset-0 bg-black/80 z-[100] flex flex-col justify-end">
          <div className="bg-white rounded-t-[3rem] p-8 space-y-8 animate-in slide-in-from-bottom duration-500 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-primary">شروط التنفيذ الصارمة</h2>
                <p className="text-xs text-muted-foreground">مشروع: {selectedProject.donorContent?.title}</p>
              </div>
              <Button variant="ghost" onClick={() => setSelectedProject(null)} className="rounded-full h-12 w-12 bg-slate-50">✕</Button>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-5 bg-slate-50 rounded-3xl space-y-1">
                  <p className="text-[9px] font-bold text-muted-foreground uppercase">قيمة العقد الكلية</p>
                  <p className="text-xl font-bold text-primary">{selectedProject.repairCost.toLocaleString()} ر.س</p>
                </div>
                <div className="p-5 bg-red-50 rounded-3xl space-y-1 border border-red-100">
                  <p className="text-[9px] font-bold text-red-600 uppercase">مبلغ الضمان المطلوب (80%)</p>
                  <p className="text-xl font-bold text-red-700">{selectedProject.guaranteeRequired.toLocaleString()} ر.س</p>
                </div>
              </div>

              <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/10 space-y-4">
                <div className="flex items-center gap-2 text-primary">
                  <ShieldCheck className="w-5 h-5" />
                  <span className="font-bold text-sm">التعهد القانوني</span>
                </div>
                <ul className="text-[11px] text-muted-foreground space-y-3 leading-relaxed pr-4 list-disc">
                  <li>أتعهد بصفتي مقاولاً معتمداً بالبدء في العمل خلال 48 ساعة من دفع الضمان.</li>
                  <li>أقر بأن مبلغ الضمان (80%) سيتم احتجازه كرهن مالي لحين تسليم المشروع وقبوله فنياً.</li>
                  <li>في حال التوقف عن العمل أو مخالفة كراسة الشروط، يحق لمنصة ARZEGRBY مصادرة الضمان.</li>
                </ul>
              </div>

              <div className="space-y-3 pt-4">
                <Button 
                  className="w-full h-16 text-lg font-bold ehsan-gradient rounded-2xl shadow-2xl"
                  onClick={() => confirmClaim(selectedProject.id)}
                >
                  <Wallet className="w-6 h-6 ml-2" /> دفع الضمان واستلام المشروع
                </Button>
                <p className="text-[10px] text-center text-muted-foreground">
                  بالضغط على الزر أعلاه، أنت توافق على كافة الشروط القانونية والمالية للمنصة.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
