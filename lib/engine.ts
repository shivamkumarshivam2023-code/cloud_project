import { CLOUDWISE_CONFIG as C } from './config';
import { z } from 'zod';
export const workloadSchema = z.object({
  name: z.string().trim().min(2).max(80).default('My workload'),
  users: z.number().int().min(1).max(1000000),
  traffic: z.array(z.number().min(0).max(1000000)).length(24),
  storageGb: z.number().min(0).max(1000000),
  dataOutGb: z.number().min(0).max(1000000),
  needsOsControl: z.boolean(),
  dataMustStayOnCampus: z.boolean()
});
export type Workload = z.infer<typeof workloadSchema>;
const ceil = Math.ceil;
const round2 = (n:number) => Math.round(n*100)/100;
function instancesFor(rps:number, capacity:number) { return Math.max(C.minimumInstances, ceil(rps/(capacity*C.targetUtilisation))); }
function pickIaasSize(peak:number) { return C.rates.iaas.find(x=>peak <= x.capacity*C.targetUtilisation) ?? C.rates.iaas[2]; }
export function estimate(workload:Workload) {
  const peak = Math.max(...workload.traffic);
  const iaasSize = pickIaasSize(peak);
  const iaasRequired = workload.traffic.map(v=>instancesFor(v,iaasSize.capacity));
  const fixedIaas = Math.max(...iaasRequired);
  const iaasActual = iaasRequired.map((_,i)=> i===0 ? C.minimumInstances : Math.max(C.minimumInstances, iaasRequired[i-1]));
  const iaasBreaches = workload.traffic.map((v,i)=>({hour:i,requestsPerSecond:v,required:iaasRequired[i],available:iaasActual[i]})).filter(x=>x.available < x.required);
  const iaasCompute = iaasActual.reduce((s,n)=>s+n*iaasSize.hourly,0)*C.daysPerMonth;
  const reservedCompute = fixedIaas*iaasSize.hourly*C.billingHoursPerMonth*(1-C.rates.reservedDiscount);
  const paasRequired = workload.traffic.map(v=>instancesFor(v,C.rates.paas.capacity));
  const paasActual = paasRequired.map((_,i)=> i===0 ? C.minimumInstances : Math.max(C.minimumInstances,paasRequired[i-1]));
  const paasBreaches = workload.traffic.map((v,i)=>({hour:i,requestsPerSecond:v,required:paasRequired[i],available:paasActual[i]})).filter(x=>x.available<x.required);
  const paasCompute = paasActual.reduce((s,n)=>s+n*C.rates.paas.hourly,0)*C.daysPerMonth;
  const storage = workload.storageGb*C.rates.storagePerGbMonth;
  const transfer = workload.dataOutGb*C.rates.dataOutPerGb;
  const onPremServers = instancesFor(peak,C.rates.onPrem.capacity);
  const onPremCompute = onPremServers*(C.rates.onPrem.serverOneTime/C.rates.onPrem.amortisationMonths+C.rates.onPrem.monthlyPowerUpkeep);
  const rows = [
    {id:'ondemand',name:'On-demand IaaS',compute:iaasCompute,storage,transfer,total:iaasCompute+storage+transfer,detail:`${iaasSize.name}; hourly elastic estimate`},
    {id:'reserved',name:'Reserved IaaS',compute:reservedCompute,storage,transfer,total:reservedCompute+storage+transfer,detail:`${fixedIaas} ${iaasSize.name} instance(s), 40% off, billed for 720 hours`},
    {id:'paas',name:'PaaS',compute:paasCompute,storage,transfer,total:paasCompute+storage+transfer,detail:'₹6/hour per instance; one-hour scale-up delay simulated'},
    {id:'saas',name:'SaaS',compute:workload.users*C.rates.saas.perUserMonthly,storage,transfer,total:workload.users*C.rates.saas.perUserMonthly+storage+transfer,detail:`₹150 × ${workload.users} users/month`},
    {id:'onprem',name:'On-premise',compute:onPremCompute,storage,transfer,total:onPremCompute+storage+transfer,detail:`${onPremServers} server(s); each ₹2,40,000 amortised over 36 months + ₹3,000 monthly upkeep`}
  ];
  const sorted=[...rows].sort((a,b)=>a.total-b.total);
  const recommendation = recommend(workload,peak);
  const fixedProvisioning = Math.max(...iaasRequired);
  const fixedInstanceHours = fixedProvisioning*24;
  const elasticInstanceHours = iaasActual.reduce((a,b)=>a+b,0);
  const wastePct = fixedInstanceHours===0?0:Math.max(0,(fixedInstanceHours-elasticInstanceHours)/fixedInstanceHours*100);
  const fixedCost=fixedInstanceHours*iaasSize.hourly*C.daysPerMonth;
  const saved=Math.max(0,fixedCost-iaasCompute);
  const breakEven = Array.from({length:60},(_,i)=>{const month=i+1;return {month,onPremCumulative:onPremCompute*month,cloudCumulative:rows[0].total*month};});
  const firstBreakEven=breakEven.find(x=>x.onPremCumulative<=x.cloudCumulative)?.month ?? null;
  const mixed = optimiseMixed(iaasRequired,iaasSize.hourly);
  return {
    workload, recommendation, costs:rows, cheapest:sorted[0].id, iaasSize:iaasSize.name,
    simulator:{hours:workload.traffic.map((r,i)=>({hour:i,requests:r,required:iaasRequired[i],actual:iaasActual[i],fixed:fixedProvisioning})),breachHours:iaasBreaches.map(x=>x.hour),breachDetails:iaasBreaches,overProvisioningWastePct:round2(wastePct),moneySaved:round2(saved),fixedProvisioning,elasticInstances:iaasActual.reduce((a,b)=>a+b,0),fixedInstanceHours,elasticInstanceHours},
    paasSimulator:{breachHours:paasBreaches.map(x=>x.hour)},
    breakEven:{months:breakEven,firstMonth:firstBreakEven},mixedPlan:mixed,
    assumptions:{utilisation:C.targetUtilisation,minimumInstances:C.minimumInstances,scaleUpDelayHours:C.scaleUpDelayHours,daysPerMonth:C.daysPerMonth}
  };
}
function recommend(w:Workload,peak:number) {
  let serviceModel:string, serviceReason:string;
  if(w.needsOsControl){serviceModel='IaaS';serviceReason='OS-level control is required, so virtual machines provide the needed operating-system and runtime control.';}
  else if(w.users>=5000 && !w.dataMustStayOnCampus){serviceModel='SaaS';serviceReason='A large user base with no OS-level control requirement makes a managed subscription model a simple fit.';}
  else {serviceModel='PaaS';serviceReason='The workload does not require OS-level control; PaaS reduces server administration while supporting application deployment and scaling.';}
  let deploymentModel:string, deploymentReason:string;
  if(w.dataMustStayOnCampus){deploymentModel='Hybrid';deploymentReason='The data-residency requirement keeps sensitive data on campus while allowing suitable application components to use cloud resources.';}
  else if(w.needsOsControl){deploymentModel='Private';deploymentReason='OS-level control and dedicated configuration needs favour a private deployment environment.';}
  else {deploymentModel='Public';deploymentReason='No campus-only data constraint is specified, so a public cloud offers on-demand access and elasticity.';}
  return {serviceModel,serviceReason,deploymentModel,deploymentReason,peakRequestsPerSecond:peak};
}
function optimiseMixed(required:number[],hourly:number) {
  const peak=Math.max(...required); let best={base:1,total:Number.POSITIVE_INFINITY,monthly:0,baseCost:0,peakCost:0};
  for(let base=1;base<=peak;base++){
    const reserved=base*hourly*C.billingHoursPerMonth*(1-C.rates.reservedDiscount);
    const peakOnDemand=required.reduce((s,n)=>s+Math.max(0,n-base)*hourly,0)*C.daysPerMonth;
    const total=reserved+peakOnDemand;
    if(total<best.total) best={base,total,monthly:round2(total),baseCost:round2(reserved),peakCost:round2(peakOnDemand)};
  }
  return best;
}
