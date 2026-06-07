
import { create } from 'zustand';

export type UserRole = 'citizen' | 'admin' | 'donor' | 'contractor';

export interface Location {
  lat: number;
  lng: number;
  address: string;
}

export type ProjectType = 'طرق' | 'مستشفيات' | 'إسكان' | 'زراعة' | 'بنية تحتية';

export interface DamageReport {
  id: string;
  reporterId: string;
  photoUrl: string;
  description: string;
  location: Location;
  status: 'pending' | 'approved' | 'partially_funded' | 'fully_funded' | 'in_progress' | 'completed';
  projectType: ProjectType;
  severityScore?: number;
  repairCost: number;
  collectedAmount: number;
  guaranteeRequired: number; // 80% of repairCost
  isGuaranteePaid?: boolean;
  donorContent?: {
    title: string;
    description: string;
    impactStatement: string;
  };
  technicalSpecs?: {
    material: string;
    depthOrSize: string;
    estimatedDays: number;
    additionalNotes: string;
  };
  contractorId?: string;
  createdAt: number;
}

interface BinaaState {
  reports: DamageReport[];
  addReport: (report: Omit<DamageReport, 'id' | 'createdAt' | 'status' | 'collectedAmount' | 'guaranteeRequired'>) => void;
  updateReport: (id: string, updates: Partial<DamageReport>) => void;
  donate: (reportId: string, amount: number) => void;
  payGuarantee: (reportId: string) => void;
}

export const useBinaaStore = create<BinaaState>((set) => ({
  reports: [
    {
      id: '1',
      reporterId: 'demo',
      photoUrl: 'https://picsum.photos/seed/hosp/600/400',
      description: 'بناء مركز صحي أولي لخدمة أهالي المنطقة الشمالية.',
      location: { lat: 24.7136, lng: 46.6753, address: 'حي النرجس، الرياض' },
      status: 'partially_funded',
      projectType: 'مستشفيات',
      repairCost: 500000,
      collectedAmount: 125000,
      guaranteeRequired: 400000, // 80% of 500k
      createdAt: Date.now() - 86400000,
      donorContent: {
        title: "مشروع نبض المجتمع الصحي",
        description: "نسعى لتوفير رعاية صحية عاجلة لأكثر من 5000 نسمة في حي النرجس.",
        impactStatement: "تقليل مسافة الانتقال للمستشفيات البعيدة بنسبة 70%."
      }
    }
  ],
  addReport: (data) => set((state) => ({
    reports: [
      {
        ...data,
        id: Math.random().toString(36).substring(7),
        createdAt: Date.now(),
        status: 'pending',
        collectedAmount: 0,
        guaranteeRequired: data.repairCost * 0.8,
      },
      ...state.reports
    ]
  })),
  updateReport: (id, updates) => set((state) => ({
    reports: state.reports.map((r) => r.id === id ? { ...r, ...updates } : r)
  })),
  donate: (reportId, amount) => set((state) => ({
    reports: state.reports.map((r) => {
      if (r.id === reportId) {
        const newAmount = r.collectedAmount + amount;
        let newStatus = r.status;
        if (newAmount >= r.repairCost) newStatus = 'fully_funded';
        else if (newAmount > 0) newStatus = 'partially_funded';
        return { ...r, collectedAmount: newAmount, status: newStatus };
      }
      return r;
    })
  })),
  payGuarantee: (reportId) => set((state) => ({
    reports: state.reports.map((r) => 
      r.id === reportId ? { ...r, isGuaranteePaid: true, status: 'in_progress' } : r
    )
  }))
}));
