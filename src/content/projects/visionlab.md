---
title: VisionLab
description: Blending a smaller region in an OpenCV pipeline reduced mean processing time at 1080p from 36.97 to 19.84 ms.
order: 2
label: Python · OpenCV
repo: https://github.com/ivanshevchuk0/VisionLab
legend: [Full frame, Region of interest]
caption: Mean processing time in milliseconds from segmentation to composite on synthetic frames. Each bar represents 50 timed calls.
chart:
  - ["480p",6.38,3.01]
  - ["720p",18.90,9.92]
  - ["1080p",36.97,19.84]
---
## What can stay untouched?

I wanted a red object to disappear from a webcam feed. The program captures a clean background using the median of 60 frames. For each new frame it combines two red hue ranges, cleans the mask with opening and closing, then keeps the largest component.

The first version blended every pixel. Outside the softened mask, alpha equals zero, so the output there is already the input frame. The question was how to skip that work without cutting off the edge.

## Find the rectangle after the blur

The [compositor](https://github.com/ivanshevchuk0/VisionLab/blob/06c402a69cde17c4e872de570e768b5fd98bff65/visionlab/compositing.py) dilates twice with a 3 × 3 kernel and applies a 5 × 5 Gaussian blur before finding the bounding rectangle. Taking the rectangle earlier would clip pixels that acquire nonzero alpha during filtering.

For a partial rectangle I copy the frame and write the blended region into that copy. An empty mask returns a copy immediately. A full-size rectangle lets the function return the blend directly.

## What the timer includes

The [paired pipeline run](https://github.com/ivanshevchuk0/VisionLab/blob/06c402a69cde17c4e872de570e768b5fd98bff65/benchmarks/results/roi_pipeline/comparison.json) uses one OpenCV thread on an i7-12700H with OpenCL off. It alternates order after ten warm-ups per implementation and resolution. A red rectangle covers a quarter of the frame alongside a smaller distractor. At 1080p the 95th percentile dropped from 42.35 to 21.65 ms. Camera capture and display sit outside the timer.

Before timing, the driver checks every channel with `np.array_equal`. The [tests](https://github.com/ivanshevchuk0/VisionLab/blob/06c402a69cde17c4e872de570e768b5fd98bff65/tests/test_compositing.py) also cover disconnected regions and masks touching the edge. Pixel equality establishes that the optimization preserves the output. It says nothing about whether the mask selected the right object.

## Where it breaks

A narrow diagonal stripe can span most of the image. Its bounding box leaves little work to skip. Lighting shifts can also move pixels outside the hue thresholds, and a moving camera makes the background stale. [A closer look at mask geometry](/writing/bounding-box/) explains how to test the first problem.
