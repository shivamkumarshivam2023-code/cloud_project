import { NextRequest, NextResponse } from 'next/server';
import { estimate, workloadSchema } from '@/lib/engine';
export async function POST(req:NextRequest){
  try{const body=await req.json();const parsed=workloadSchema.safeParse(body);if(!parsed.success)return NextResponse.json({error:'Invalid workload',details:parsed.error.flatten()},{status:400});return NextResponse.json(estimate(parsed.data));}
  catch{return NextResponse.json({error:'Request body must be valid JSON.'},{status:400});}
}
