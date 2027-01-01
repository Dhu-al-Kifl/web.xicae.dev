import { del, get, update } from 'idb-keyval';

export interface Run {
  file: string;
  source: string | null;
  output: string;
  time: number;
  ms: number;
  state: 'Done' | 'Error' | 'Stopped';
}
const key = (id:string) => 'notebook.runs.v1:' + id;
export const listRuns = async (id:string) => (await get<Run[]>(key(id))) ?? [];
export const clearRuns = (id:string) => del(key(id));

export async function saveRun(id:string, run:Run) {
  // One atomic update also serializes writes from other tabs on this origin.
  await update<Run[]>(key(id), previous => {
    const records = [run,...(previous ?? [])].slice(0,20);
    let length = 0;
    for (let i=0;i<records.length;i++) {
      length += (records[i].source?.length ?? 0) + records[i].output.length;
      if (length > 2000000) return records.slice(0,i);
    }
    return records;
  });
}
