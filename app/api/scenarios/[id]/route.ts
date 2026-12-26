import { NextResponse } from 'next/server';
import { getScenario } from '@/lib/db';
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){const {id}=await params;const result=await getScenario(id);if(!result)return NextResponse.json({error:'Scenario not found'},{status:404});return NextResponse.json(result);}
