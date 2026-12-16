---
title: The shape of a shortcut
description: Two masks can cover the same number of pixels and still give a region-based compositor very different amounts of work.
label: Computer vision
order: 2
date: "2026-12-16"
---
Take a 100 × 100 image. A solid 10 × 10 square covers 100 pixels. So does a one-pixel diagonal from corner to corner. A compositor that works inside a single bounding rectangle sees 100 pixels in the first case and 10,000 in the second, before filtering.

## Why the measured gain changes

In [VisionLab](/projects/visionlab/), the rectangle is computed after dilation and blur. Those operations spread the boundary beyond the original square. They also cost time across the whole frame, even when the final rectangle is tiny.

In the [isolated 1080p experiment](https://github.com/ivanshevchuk0/VisionLab/tree/06c402a69cde17c4e872de570e768b5fd98bff65/benchmarks), the median ratio fell from 7.96× for a centered rectangle covering roughly 10% of the frame to 1.10× at full coverage. Those measurements use solid rectangles. They can’t predict the latency of the diagonal.

## A test I’d run next

Keep foreground pixel count fixed and vary the separation between two equal squares. Feed the masks directly to the compositor so the earlier largest-component filter doesn’t discard one square. Record the area of the filtered bounding box and the paired latency for each separation.

If latency follows box area, a second experiment could compare one rectangle with two smaller ones. That version would need to account for overlapping blurred edges and the extra work of finding components. I’d require exact output equality before comparing times.
