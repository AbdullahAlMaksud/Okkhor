// Turn benchmark output into an aggregate report without publishing recordings or transcripts.
import { readFileSync, writeFileSync } from "node:fs";
const path = process.argv[2];
const entries = readFileSync(path, "utf8").trim().split(/\r?\n/).map((line) => JSON.parse(line));
const summary = entries.pop();
if (!summary.clips || entries.length !== summary.clips) throw Error("Benchmark is not finished");
const {clips, seconds, elapsed, mean, wordErrorRate} = summary;
const lengths = entries.map((entry) => entry.ms / 1000).sort((a,b)=>a-b);
const percentile = (p) => lengths[Math.ceil(p*lengths.length)-1].toFixed(2);
const unique = new Set(entries.map((x)=>x.ref.normalize("NFC"))).size;
const csv=["file,latency_ms,word_edits", ...entries.map((x)=>[x.name,x.ms,x.diff].join(","))].join("\n");
const report=[
 "# অক্ষর · অফলাইন বাংলা ভয়েস পরীক্ষা",
 "",
 "Windows 11 x64, Intel Core i5-10300H, NVIDIA GTX 1650 (4 GB)। whisper.cpp v1.8.2 CUDA 12.4 এবং [BanglaASR Small Q5](https://huggingface.co/tastudioby0mf99/tas-bangla-whisper) মডেল ব্যবহার করা হয়েছে।",
 "",
 "| পরিমাপ | ফল |","|---|---:|",
 "| অডিও ক্লিপ | "+clips+" |",
 "| আলাদা রেফারেন্স বাক্য | "+unique+" |",
 "| অডিওর মোট দৈর্ঘ্য | "+seconds.toFixed(2)+" সেকেন্ড |",
 "| প্রক্রিয়ায় মোট সময় | "+elapsed.toFixed(2)+" সেকেন্ড |",
 "| প্রতি ক্লিপে গড় সময় | "+mean.toFixed(2)+" সেকেন্ড |",
 "| মধ্যমা | "+percentile(.5)+" সেকেন্ড |",
 "| ৯৫তম পার্সেন্টাইল | "+percentile(.95)+" সেকেন্ড |",
 "| শব্দের ভুলের হার (WER) | "+(100*wordErrorRate).toFixed(2)+"% |",
 "",
 "উৎস হিসেবে [Google FLEURS বাংলা dev সেট](https://huggingface.co/datasets/google/fleurs/tree/main/data/bn_in)-এর প্রথম "+clips+"টি রেকর্ডিং নেওয়া হয়েছে। একই বাক্য একাধিক বক্তা পড়েছেন। ভাষা কোড bn দিয়ে প্রতিবার নতুন CLI প্রসেসে অডিও পাঠানো হয়েছে। সময়ের মধ্যে মডেল লোডও আছে। একই সময়ে কিছু বিল্ড ও টেস্ট চলায় গতিতে তারতম্য হতে পারে।",
 "",
 "রেফারেন্স ও ফলাফল NFC-তে এনে বিরামচিহ্ন বাদ দিয়ে শব্দভিত্তিক পরিবর্তন, বাদ পড়া ও সংযোজন গোনা হয়েছে। মোট ভুলকে রেফারেন্স শব্দসংখ্যা দিয়ে ভাগ করে WER নির্ণয় করা হয়েছে। কম হলে ভালো। এটি কাঁচা মডেলের ফল। পরিচিত শব্দ ইংরেজিতে বদলানোর অপশন, সরাসরি মাইক্রোফোন, বাংলাদেশের আঞ্চলিক উচ্চারণ, বাংলা–ইংরেজি মিশ্র রেকর্ডিং ও ক্লাউড এই মাপে যাচাই করা হয়নি।",
 "",
 "[প্রতি ক্লিপের সময় ও ভুলের সংখ্যা](voice-samples.csv)",
 "",
 "পুনরায় মাপার জন্য একই CLI, মডেল ও ডেটাসেট দিয়ে scripts/benchmark.mjs চালিয়ে আউটপুট JSONL ফাইলে রাখুন। তারপর node scripts/report.mjs path-to-results.jsonl চালান।",
 ""].join("\n");
writeFileSync("build/voice-results.md",report);
writeFileSync("build/voice-samples.csv",csv+"\n");
console.log(summary,"unique",unique,"median",percentile(.5),"p95",percentile(.95));
