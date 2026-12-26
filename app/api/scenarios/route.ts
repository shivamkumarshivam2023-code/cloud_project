import { NextRequest, NextResponse } from 'next/server';
import { estimate, workloadSchema } from '@/lib/engine';
import { listScenarios, saveScenario } from '@/lib/db';
export async function GET(){try{return NextResponse.json({scenarios:await listScenarios()});}catch{return NextResponse.json({error:'Could not load scenarios'},{status:500});}}
export async function POST(req:NextRequest){try{const body=await req.json();const parsed=workloadSchema.safeParse(body);if(!parsed.success)return NextResponse.json({error:'Invalid workload',details:parsed.error.flatten()},{status:400});const result=estimate(parsed.data);const saved=await saveScenario(result);return NextResponse.json({...saved,url:`/scenario/${saved.id}`,result},{status:201});}catch{return NextResponse.json({error:'Could not save scenario'},{status:500});}}
