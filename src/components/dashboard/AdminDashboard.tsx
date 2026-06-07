'use client';

import React, { useState } from 'react';
import { useBinaaStore, DamageReport } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ShieldAlert, CheckCircle2, ChevronRight, Settings, FileText, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { generateTechnicalSpecs } from '@/ai/flows/generate-technical-specs';
import { generateDonorProjectDescription } from '@/ai/flows/generate-donor-project-description';
import { useToast } from '@/hooks/use-toast';

export function AdminDashboard() {
  const { reports, updateReport } = useBinaaStore();
  const [selectedReport, setSelectedReport] = useState<DamageReport | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Filter for reports that need review
  const pendingReports = reports.filter(r => r.status === 'pending');

  const handleProcessReport = async (report: DamageReport) => {
    setSelectedReport(report);
  };

  const handleGenerateSpecs = async () => {
    if (!selectedReport) return;
    setLoading(true);
    try {
      const specs = await generateTechnicalSpecs({
        damageType: selectedReport.damageType || 'General Infrastructure',
        severity: 'medium', // Simulation
        description: selectedReport.description,
      });

      const donorInfo = await generateDonorProjectDescription({
        damageType: selectedReport.damageType || 'General Infrastructure',
        severityScore: selectedReport.severityScore || 3,
        initialDescription: selectedReport.description,
        locationDescription: selectedReport.location.address,
        repairCost: 500, // Fixed mock cost for demo
        technicalSpecs: specs.recommendedMaterial + ", " + specs.repairDepthOrSize,
      });

      updateReport(selectedReport.id, {
        technicalSpecs: {
          material: specs.recommendedMaterial,
          depthOrSize: specs.repairDepthOrSize,
          estimatedHours: specs.estimatedTimeHours,
          additionalNotes: specs.additionalNotes,
        },
        donorContent: donorInfo,
        repairCost: 500,
        status: 'approved',
      });

      toast({ title: "Project Approved!", description: "Specs generated and project published for donors." });
      setSelectedReport(null);
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to process report." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-headline text-2xl font-bold">Admin Hub</h2>
          <p className="text-muted-foreground text-sm">Reviewing {pendingReports.length} pending reports.</p>
        </div>
        <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
          <ShieldAlert className="w-3 h-3 mr-1" /> Verified Admin
        </Badge>
      </div>

      {!selectedReport ? (
        <div className="space-y-4">
          {pendingReports.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border-2 border-dashed border-gray-200">
              <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">All reports processed.</p>
            </div>
          ) : (
            pendingReports.map(report => (
              <Card 
                key={report.id} 
                className="cursor-pointer hover:border-primary transition-all overflow-hidden"
                onClick={() => handleProcessReport(report)}
              >
                <div className="flex h-32">
                  <div className="w-1/3 bg-gray-100">
                    <img src={report.photoUrl} alt="damage" className="w-full h-full object-cover" />
                  </div>
                  <div className="w-2/3 p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-primary">
                          {report.damageType || 'Uncategorized'}
                        </span>
                        <Badge variant="secondary" className="text-[9px]">ID: {report.id}</Badge>
                      </div>
                      <p className="text-sm font-medium line-clamp-2">{report.description}</p>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-[10px] text-muted-foreground">{new Date(report.createdAt).toLocaleDateString()}</span>
                      <Button size="sm" variant="ghost" className="h-7 text-[10px] font-bold">
                        REVIEW <ChevronRight className="w-3 h-3 ml-1" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-6 animate-in slide-in-from-right">
          <Button variant="ghost" size="sm" onClick={() => setSelectedReport(null)} className="mb-2">
            Back to Queue
          </Button>

          <Card>
            <CardHeader className="p-0 overflow-hidden rounded-t-xl">
              <img src={selectedReport.photoUrl} alt="Damage" className="w-full aspect-video object-cover" />
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div>
                <h3 className="font-headline text-xl font-bold">{selectedReport.damageType || 'Review Damage'}</h3>
                <p className="text-muted-foreground text-sm">{selectedReport.location.address}</p>
              </div>

              <div className="p-4 bg-muted/30 rounded-xl space-y-2">
                <p className="text-sm font-bold flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" /> Citizen Description
                </p>
                <p className="text-sm italic">"{selectedReport.description}"</p>
              </div>

              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-1 space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Estimated Cost (SAR)</label>
                    <Input defaultValue="500" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Severity (1-5)</label>
                    <Input defaultValue={selectedReport.severityScore || "3"} />
                  </div>
                </div>

                <Button 
                  className="w-full py-6 font-bold" 
                  onClick={handleGenerateSpecs}
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  ) : (
                    <Settings className="w-5 h-5 mr-2" />
                  )}
                  Generate Specs & Approve
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
