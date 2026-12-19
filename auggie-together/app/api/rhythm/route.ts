import {env} from 'cloudflare:workers';
import {z} from 'zod';
import {and,eq,inArray,isNull,or,gte} from 'drizzle-orm';
import {getDb} from '@/db';
import {events} from '@/db/schema';
import {ApiError,checkOrigin,failure,identity,json} from '@/lib/server';
import type {CareEvent} from '@/lib/care';
import {changeRhythm,conflict,phases} from '@/lib/rhythm';
import {revisionQuery,writeRhythm} from '@/lib/rhythm-sql';

const id=z.string().uuid(),at=z.string().datetime(),kind=z.enum(phases),version=z.number().int().positive();
const input=z.discriminatedUnion('action',[
  z.object({action:z.literal('start'),kind,at,previous:id.nullable(),playing:id.nullable()}),
  z.object({action:z.literal('stop'),id,at}),
  z.object({action:z.literal('check'),id,key:z.enum(['lights','noise','sack','bed','back']),checked:z.boolean()}),
  z.object({action:z.literal('edit'),id,version,at,end:at.nullable()}),
  z.object({action:z.literal('remove'),id,version}),
  z.object({action:z.literal('add'),kind,at,end:at}),
]);
export async function POST(req:Request){
  try{
    checkOrigin(req);
    const user=await identity();
    const parsed=input.safeParse(await req.json());
    if(!parsed.success)throw new ApiError('Check the time and activity.');
    const db=env.DB;
    if(!db)throw new Error('Journal unavailable');
    const cmd=parsed.data;
    const revision=await db.prepare(revisionQuery).first<number>('revision');
    const floor=new Date(Date.now()-2*86400000).toISOString();
    const recent=cmd.action==='start'||cmd.action==='stop'||cmd.action==='check';
    const rows=await getDb().select().from(events).where(and(eq(events.deleted,0),
      inArray(events.kind,['wake','sleep','tummy','exercise']),
      recent&&(!('at' in cmd)||cmd.at>=floor)?or(isNull(events.endedAt),gte(events.endedAt,floor)):undefined));
    let changes:CareEvent[];
    try{changes=changeRhythm(rows as CareEvent[],cmd,user);}
    catch(error){const msg=(error as Error).message;throw new ApiError(msg,msg===conflict?409:400);}
    const saved=await db.prepare(writeRhythm).bind(JSON.stringify(changes),revision).run();
    if(!saved.meta.changes)throw new ApiError(conflict,409);
    return json({ok:true});
  }catch(error){return failure(error);}
}
