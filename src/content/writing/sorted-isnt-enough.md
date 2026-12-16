---
title: A sorted array can still be wrong
description: Two four-element arrays show why ascending order and an XOR checksum can both pass after a merge loses data.
label: Testing
order: 1
date: "2026-12-16"
---
Suppose a sorter receives `[8, 3, 1, 3]` and returns `[1, 5, 5, 8]`. The length is right. Every element is at least as large as the one before it. Even the XOR of all the values is right.

## Where the evidence disappears

XOR cancels equal pairs. In the input, the two threes cancel. In the output, the two fives cancel. Both checksums reduce to `1 ^ 8`, or 9. The checksum has discarded exactly the evidence we need to distinguish these two arrays.

A sort has two obligations. It must put the values in order and preserve the number of times each value appears. Checking only that each output value existed in the input would also miss a change from `[1, 1, 2]` to `[1, 2, 2]`.

## A reference outside the timer

In [my parallel sorter](/projects/pthread-sort-scaling/), the CLI gives a quick checksum. The [C test suite](https://github.com/ivanshevchuk0/pthread-sort-scaling/blob/3c60bf9159952d373afa8995600dd098a18d7a84/tests/test_sort.c) sorts a separate copy with `qsort` and compares elements. For unsigned integers, equal values are interchangeable. An exact match checks both obligations in one pass after the reference sort.

With records, the contract might also require stability. I’d attach the original index to each record and verify increasing indices within each equal-key run. A reference sort that can reorder ties would be a poor judge of that property.
