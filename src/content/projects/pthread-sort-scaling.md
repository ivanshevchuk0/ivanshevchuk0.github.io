---
title: Parallel sorting with POSIX threads
description: Replacing a serial scan with a min-heap cut median sort time from 99.59 to 8.16 ms at 512 partitions and 16 workers.
label: C · Pthreads
order: 1
repo: https://github.com/ivanshevchuk0/pthread-sort-scaling
legend: [Scan, Min-heap]
caption: Median end-to-end time in milliseconds by partition count. Each run sorted 65,536 integers with 16 workers. Lower is faster.
chart:
  - ["16",55.65,51.29]
  - ["64",22.68,13.01]
  - ["256",51.26,6.67]
  - ["512",99.59,8.16]
---
## The fastest merge didn’t win the sort

With 512 partitions the heap saved almost 92 ms over the scan. But among the four heap configurations above, **256 partitions finished first**. Doubling the number of partitions again left less sorting work in each assignment and more ranges to manage.

I used bubble sort as a controlled workload. With *n* equal ranges of length *k*, it performs *nk(k − 1)/2* comparisons. Halving the range length roughly halves the total comparisons at fixed input size. That makes partition count a useful experimental variable and a poor substitute for worker count.

## Where the serial work goes

Workers claim disjoint ranges under a mutex and release it before sorting. The main thread joins the workers before merging. The original implementation scans each range head for every output, taking Θ(Nn) time for N elements.

The [heap implementation](https://github.com/ivanshevchuk0/pthread-sort-scaling/blob/3c60bf9159952d373afa8995600dd098a18d7a84/src/parallel_sort.c) stores one position and end offset per active range. After emitting the smallest head, it advances that range or removes it, then restores heap order. Both merges run on one thread and use O(n) extra space. The heap brings merge work down to O(N log n) for n ≥ 2.

## Holding the comparison steady

The [harness](https://github.com/ivanshevchuk0/pthread-sort-scaling/blob/3c60bf9159952d373afa8995600dd098a18d7a84/benchmarks/merge_compare.c) runs one warm-up pair and seven measured pairs per setting. Each pair gets copies of the same input. The first algorithm alternates. Four splits, three worker counts and two algorithms produce [168 measured runs](https://github.com/ivanshevchuk0/pthread-sort-scaling/blob/3c60bf9159952d373afa8995600dd098a18d7a84/benchmarks/results/merge_comparison/samples.csv).

The complete comparison dataset, descriptive statistics and reproducibility instructions are archived on Zenodo under CC BY 4.0: [Shevchuk, Ivan (2026), Paired timings for scan and min-heap merges in a POSIX-threaded integer sorter, version 1.0](https://doi.org/10.5281/zenodo.25395847).

At 512 partitions and 16 workers, median merge time fell from 95.34 to 3.72 ms. The 25.62× merge gain became 12.21× end to end. At 16 partitions, the merge gained 2.23× but the full sort gained just 1.08×. The workers still had 4,096 elements each to sort.

## Checks and limits

Run `make test` to compare complete arrays with `qsort`, including duplicates and extreme values. [Why the checksum alone can miss errors](/writing/sorted-isnt-enough/).

This experiment uses one input size, fixed configuration order and seven pairs per setting. The comparison lacks a separate host log. The [reproduction guide](https://github.com/ivanshevchuk0/pthread-sort-scaling/tree/3c60bf9159952d373afa8995600dd098a18d7a84/benchmarks) distinguishes it from the original worker-scaling run. The default CLI still uses the scan.
