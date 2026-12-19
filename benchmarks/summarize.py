"""Print per-engine medians from the JSON lines written by ibus.py."""
import itertools
import json
import statistics
import sys

records = [json.loads(line) for line in sys.stdin if line.strip()]
names = ("okkhor", "ibus-avro", "OpenBangla")
orders = [tuple(row["engine"] for row in records if row["trial"] == trial)
          for trial in range(1, 7)]
if len(records) != 18 or set(orders) != set(itertools.permutations(names)):
    sys.exit("Expected six different orderings of three engines")
for row in records:
    if (row["words"], row["keys"], row["lookups"]) != (60, 275, 275):
        sys.exit("Incomplete word or lookup count")

for name in names:
    samples = [row for row in records if row["engine"] == name]
    print(name)
    for field, values in [
        ("warm PSS (MiB)", [r["warm"]["pss_kib"]/1024 for r in samples]),
        ("final PSS (MiB)", [r["final"]["pss_kib"]/1024 for r in samples]),
        ("final RSS (MiB)", [r["final"]["rss_kib"]/1024 for r in samples]),
        ("median (ms)", [r["median_us"]/1000 for r in samples]),
        ("p95 (ms)", [r["p95_us"]/1000 for r in samples]),
    ]:
        print(f"  {field}: {statistics.median(values):.3f} [{min(values):.3f}–{max(values):.3f}]")
