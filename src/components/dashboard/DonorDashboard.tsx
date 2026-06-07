'use client';

import React, { useState } from 'react';
import { useBinaaStore, DamageReport } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Heart, Landmark, Coins, TrendingUp, Search, Map as MapIcon, Filter } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';

export function DonorDashboard() {
  const { reports, donate } = useBinaaStore();
  const { toast } = useToast();
  const [selectedProject, setSelectedProject] = useState<DamageReport | null>(null);

  const activeProjects = reports.filter(r => r.status === 'approved' || r.status === 'partially_funded');

  const handleDonate = (id: string, amount: number) => {
    donate(id, amount);
    toast({ title: "شكراً لعطائك!", description: `تم استلام تبرعك بقيمة ${amount} ريال بنجاح.` });
    setSelectedProject(null);
  };

  return (
    <div className="p-6 space-y-8">
      {/* Stats Header */}
      <div className="space-y-4">
        <h2 className="text-3xl font-headline font-bold text-primary">بوابة المتبرع</h2>
        <div className="grid grid-cols-2 gap-4">
          <Card className="border-none ehsan-gradient text-white shadow-xl">
            <CardContent className="p-5 relative overflow-hidden">
              <p className="text-[10px] font-bold uppercase opacity-80 mb-1">إجمالي العطاء</p>
              <p className="text-2xl font-bold">12,450 <span className="text-xs">ر.س</span></p>
              <TrendingUp className="absolute -bottom-2 -left-2 w-16 h-16 opacity-10" />
            </CardContent>
          </Card>
          <Card className="border-none bg-secondary text-white shadow-xl">
            <CardContent className="p-5 relative overflow-hidden">
              <p className="text-[10px] font-bold uppercase opacity-80 mb-1">مشاريع اكتملت</p>
              <p className="text-2xl font-bold">42</p>
              <Landmark className="absolute -bottom-2 -left-2 w-16 h-16 opacity-10" />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Search & Map */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-3 w-4 h-4 text-muted-foreground" />
          <Input placeholder="بحث عن مدينة أو حي..." className="pr-10 rounded-2xl h-11 bg-white border-slate-100" />
        </div>
        <Button variant="outline" className="h-11 w-11 p-0 rounded-2xl border-slate-100 bg-white">
          <MapIcon className="w-5 h-5 text-primary" />
        </Button>
      </div>

      {/* Projects List */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold flex items-center gap-2 text-primary">
            <Heart className="w-4 h-4" /> فرص التبرع
          </h3>
          <Button variant="ghost" size="sm" className="text-xs font-bold text-primary p-0">تصفية</Button>
        </div>

        <div className="space-y-6">
          {activeProjects.map(project => {
            const progress = ((project.collectedAmount || 0) / (project.repairCost || 1)) * 100;
            return (
              <Card 
                key={project.id} 
                className="overflow-hidden border-none card-shadow cursor-pointer hover:scale-[1.01] transition-all"
                onClick={() => setSelectedProject(project)}
              >
                <div className="relative h-40">
                  <img src={project.photoUrl} className="w-full h-full object-cover" />
                  <div className="absolute top-3 right-3">
                    <span className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-[10px] font-bold text-primary shadow-sm">
                      {project.damageType}
                    </span>
                  </div>
                </div>
                <CardContent className="p-5 space-y-4">
                  <div>
                    <h4 className="font-headline font-bold text-lg text-primary">{project.donorContent?.title || `إصلاح ${project.damageType}`}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{project.description}</p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase">
                      <span>اكتمال الدعم</span>
                      <span>{Math.round(progress)}%</span>
                    </div>
                    <Progress value={progress} className="h-2 bg-slate-100" />
                    <div className="flex justify-between items-end pt-1">
                      <p className="text-sm">
                        <span className="font-bold text-primary">{project.collectedAmount}</span> 
                        <span className="text-muted-foreground text-xs"> / {project.repairCost} ر.س</span>
                      </p>
                      <Button size="sm" className="h-9 px-6 rounded-full font-bold ehsan-gradient shadow-lg">تبرع الآن</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Donation Modal */}
      {selectedProject && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex flex-col justify-end">
          <div className="bg-white rounded-t-[2.5rem] p-8 space-y-6 animate-in slide-in-from-bottom">
             <div className="flex justify-between items-center">
              <h2 className="text-2xl font-headline font-bold text-primary">دعم مشروع</h2>
              <Button variant="ghost" onClick={() => setSelectedProject(null)} className="rounded-full">إغلاق</Button>
            </div>
            <div className="space-y-6">
              <div className="p-4 bg-muted/50 rounded-2xl">
                <p className="text-sm font-bold">{selectedProject.damageType}</p>
                <p className="text-xs text-muted-foreground">{selectedProject.location.address}</p>
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                {[50, 100, 500].map(amt => (
                  <Button 
                    key={amt} 
                    variant="outline" 
                    className="h-20 flex flex-col gap-1 rounded-2xl border-2 border-slate-50 bg-slate-50 hover:bg-white hover:border-primary transition-all"
                    onClick={() => handleDonate(selectedProject.id, amt)}
                  >
                    <span className="text-lg font-bold text-primary">{amt}</span>
                    <span className="text-[10px] text-muted-foreground">ريال</span>
                  </Button>
                ))}
              </div>

              <div className="relative">
                <Input placeholder="أدخل مبلغاً آخر..." className="h-12 text-center rounded-xl bg-slate-50 border-none" />
                <Coins className="absolute left-4 top-3.5 w-5 h-5 text-muted-foreground opacity-50" />
              </div>

              <p className="text-[10px] text-center text-muted-foreground px-4">
                تبرعك يساهم بشكل مباشر في تحسين البنية التحتية لمنطقتك. جميع التبرعات موثقة وتحت إشراف المنصة.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
