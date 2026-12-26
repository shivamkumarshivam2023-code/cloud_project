import { NextResponse } from 'next/server';
import { execSync } from 'child_process';
export async function GET(){let commit=process.env.VERCEL_GIT_COMMIT_SHA||process.env.COMMIT_SHA||'local-development';try{if(commit==='local-development')commit=execSync('git rev-parse --short HEAD',{stdio:['ignore','pipe','ignore']}).toString().trim();}catch{}return NextResponse.json({status:'ok',roll_no:process.env.ROLL_NUMBER||'REPLACE_WITH_ROLL_NUMBER',problem:2,commit},{status:200});}
