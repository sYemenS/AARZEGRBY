'use client';

import React, { useState } from 'react';
import { useBinaaStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Camera, MapPin, Send, Loader2, CheckCircle2, History, Plus } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { aiDamageValidation } from '@/ai/flows/ai-damage-validation-flow';

export function CitizenDashboard() {
  const [isReporting, setIsReporting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const { addReport, reports } = useBinaaStore();
  const { toast } = useToast();

  const handlePhotoClick = () => {
    const randomId = Math.floor(Math.random() * 1000);
    setPhoto(`https://picsum.photos/seed/${randomId}/600/400`);
  };

  const handleSubmit = async () => {
    if (!photo || !description) return;

    setLoading(true);
    try {
      const res = await aiDamageValidation({
        photoDataUri: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDAREAAhEBAxEB/8QAFAABAAAAAAAAAAAAAAAAAAAAAP/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AWH0A/9k=',
        description
      });

      addReport({
        reporterId: 'citizen_current',
        photoUrl: photo,
        description,
        location: { lat: 24.7136, lng: 46.6753, address: 'حي المروج، الرياض' },
        damageType: res.damageType,
        severityScore: res.severityScore,
        aiNotes: res.notes,
      });

      toast({ title: "تم رفع البلاغ!", description: "شكراً لمساهمتك في تحسين مدينتك." });
      setIsReporting(false);
      setPhoto(null);
      setDescription('');
    } catch (err) {
      console.error(err);
      toast({ title: "خطأ", description: "فشل إرسال البلاغ." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-8">
      <div className="flex flex-col gap-1">
        <h2 className="text-3xl font-headline font-bold text-primary">أهلاً بك،</h2>
        <p className="text-muted-foreground">ساهم في تحسين جودة الحياة في حيك.</p>
      </div>

      {!isReporting ? (
        <>
          <Card className="border-none ehsan-gradient text-white shadow-2xl overflow-hidden relative min-h-[220px] flex flex-col justify-center">
            <CardContent className="p-8 space-y-6 relative z-10">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                <Camera className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-2xl font-headline font-bold">بلاغ جديد</h3>
                <p className="text-white/80 text-sm">صور الضرر وارسله للجهات المعنية</p>
              </div>
              <Button 
                className="w-full bg-white text-primary hover:bg-slate-50 font-bold h-12 rounded-xl"
                onClick={() => setIsReporting(true)}
              >
                ابدأ التبليغ الآن
              </Button>
            </CardContent>
            <div className="absolute top-0 left-0 w-40 h-40 bg-white/10 rounded-full -ml-20 -mt-20 blur-3xl"></div>
          </Card>

          <div className="space-y-4">
            <h4 className="font-bold flex items-center gap-2 text-primary">
              <History className="w-4 h-4" /> بلاغاتي الأخيرة
            </h4>
            <div className="space-y-3">
              {reports.filter(r => r.reporterId === 'citizen_current').map(report => (
                <Card key={report.id} className="border-none card-shadow overflow-hidden">
                  <div className="flex p-3 gap-4">
                    <img src={report.photoUrl} className="w-16 h-16 rounded-xl object-cover" />
                    <div className="flex-1 space-y-1">
                      <p className="font-bold text-sm text-primary">{report.damageType || 'قيد التحليل'}</p>
                      <p className="text-[10px] text-muted-foreground line-clamp-1">{report.description}</p>
                      <Badge className={report.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}>
                        {report.status === 'pending' ? 'تحت المراجعة' : 'تم الاعتماد'}
                      </Badge>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </>
      ) : (
        <Card className="animate-in fade-in zoom-in-95 border-none card-shadow rounded-[2rem]">
          <CardContent className="p-8 space-y-8">
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-headline font-bold text-primary">تفاصيل البلاغ</h3>
              <Button variant="ghost" onClick={() => setIsReporting(false)} className="rounded-full">إلغاء</Button>
            </div>

            <div 
              className={cn(
                "aspect-[4/3] rounded-3xl border-2 border-dashed flex flex-col items-center justify-center gap-4 cursor-pointer overflow-hidden transition-all bg-slate-50",
                photo ? "border-solid border-primary" : "border-slate-200 hover:border-primary/50"
              )}
              onClick={handlePhotoClick}
            >
              {photo ? (
                <img src={photo} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <>
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                    <Plus className="w-8 h-8 text-primary" />
                  </div>
                  <p className="text-sm font-bold text-muted-foreground">اضغط لالتقاط صورة</p>
                </>
              )}
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-3 text-primary bg-primary/5 p-4 rounded-2xl border border-primary/10">
                <MapPin className="w-5 h-5" />
                <span className="text-xs font-bold">سيتم تحديد الموقع تلقائياً عبر GPS</span>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-bold mr-1 text-primary">صف المشكلة بوضوح</label>
                <Textarea 
                  placeholder="مثال: حفرة عميقة في منتصف الشارع تسبب تلف لإطارات السيارات..." 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="min-h-[120px] rounded-2xl bg-slate-50 border-none resize-none p-4"
                />
              </div>
            </div>

            <Button 
              className="w-full h-14 text-xl font-bold ehsan-gradient shadow-2xl rounded-2xl"
              disabled={loading || !photo || !description}
              onClick={handleSubmit}
            >
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Send className="w-6 h-6 ml-2" />}
              إرسال البلاغ
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
