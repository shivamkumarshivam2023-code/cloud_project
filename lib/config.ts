/** Single source of truth for the fictional ABES Cloud rate card and simulator rules. */
export const CLOUDWISE_CONFIG = {
  targetUtilisation: 0.70,
  minimumInstances: 1,
  scaleUpDelayHours: 1,
  billingHoursPerMonth: 720,
  daysPerMonth: 30,
  rates: {
    iaas: [
      { id: 'small', name: 'IaaS VM Small', vcpu: 2, memoryGb: 4, hourly: 4, capacity: 100 },
      { id: 'medium', name: 'IaaS VM Medium', vcpu: 4, memoryGb: 8, hourly: 8, capacity: 200 },
      { id: 'large', name: 'IaaS VM Large', vcpu: 8, memoryGb: 16, hourly: 16, capacity: 400 }
    ],
    reservedDiscount: 0.40,
    paas: { name: 'PaaS app instance', hourly: 6, capacity: 150 },
    saas: { name: 'SaaS subscription', perUserMonthly: 150 },
    onPrem: { serverOneTime: 240000, amortisationMonths: 36, monthlyPowerUpkeep: 3000, capacity: 400 },
    storagePerGbMonth: 2,
    dataOutPerGb: 5
  }
} as const;
export const TRAFFIC_TEMPLATES: Record<string, number[]> = {
  'College ERP': [8,6,5,4,4,8,18,35,55,70,82,90,88,84,78,85,95,80,55,35,24,18,13,10],
  'Food delivery': [5,3,2,2,3,8,18,30,25,18,20,35,58,45,32,30,42,65,90,100,85,55,25,12],
  'Online learning': [4,3,2,2,4,8,18,32,48,60,72,75,68,62,70,82,95,100,88,70,52,32,16,8],
  'Steady API': Array.from({length:24},()=>50)
};
