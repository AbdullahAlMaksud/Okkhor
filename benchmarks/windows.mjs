// Summarize the counters captured by windows.ps1. No dependencies.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const [, ...lines] = readFileSync(process.argv[2] ?? new URL("./windows-samples.csv", import.meta.url), "utf8").trim().split(/\r?\n/);
const rows = lines.map(line => {
  const [i, app, name, slot, time, cpu, rss, commit] = line.replaceAll('"', '').split(',');
  return {i: +i, app, name, slot, time: BigInt(time), cpu: BigInt(cpu), rss: +rss, commit: +commit};
});
const median = data => {
  const a = [...data].sort((x,y) => x-y);
  return (a[Math.floor((a.length-1)/2)] + a[Math.floor(a.length/2)])/2;
};
for (const app of ['Avro','Borno','Okkhor']) {
  const subset = rows.filter(x => x.app === app);
  const samples = [...new Set(subset.map(x => x.i))].map(i => subset.filter(x => x.i === i));
  const first = samples[0], last = samples.at(-1);
  const slots = a => a.map(x=>x.slot).sort();
  assert(samples.length >= 2);
  for (const sample of samples) assert.deepEqual(slots(sample),slots(first));
  const seconds = Number(last[0].time-first[0].time)/1e7;
  const cpu = a => a.reduce((n,x)=>n+x.cpu,0n);
  const cpuMs = Number(cpu(last) - cpu(first))/1e4;
  assert(seconds>0 && cpuMs >= 0);
  const mib = (field, group) => samples.map(s=>s.filter(x=>!group || x.name===group).reduce((n,x)=>n+x[field],0)/1048576);
  const ram = mib('rss');
  assert(ram.every(x=>x>0));
  console.log(app, {samples:samples.length, processes:first.length, seconds, privateWorkingSetMiB:median(ram), min:Math.min(...ram),max:Math.max(...ram),privateCommitMiB:median(mib('commit')), cpuMs, cpuMsPerMinute:60*cpuMs/seconds});
  for(const name of new Set(first.map(x=>x.name))) console.log(name, median(mib('rss',name)));
}
