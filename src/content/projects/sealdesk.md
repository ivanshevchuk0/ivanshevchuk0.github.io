---
title: Sealdesk
description: In a HackYeah team project, I changed how a FastAPI gateway checks requests and responds when it can no longer verify its audit log.
label: Python · FastAPI
repo: https://github.com/ivanshevchuk0/Sealdesk
order: 3
---
## A decision before dispatch

Our team built a gateway for AI tool calls for the Goldman Sachs challenge at HackYeah. My part covered request metadata and the boundary between checking the audit log and calling an upstream service.

A successful check tells the gateway what it knew at that instant. Reusing the result later leaves a gap. If verification fails, the gateway should decline the next request before it can have a side effect.

## Testing the boundary

[My change and regression tests](https://github.com/ivanshevchuk0/Sealdesk/commit/bb1525a067124a06da9141b4228759bd8ee8d843) exercise that sequence. A successful request establishes a healthy state. The test changes the log, sends another request and checks for HTTP 503 with an `audit_unavailable` error.

The crucial assertions inspect the upstream call count and the list of side effects. An error response alone would also pass if the gateway called the service first and discovered the problem afterwards.

## The cost of stopping

Once a live verification failure is recorded, restoring the file alone doesn’t clear the failure. That trades availability for a chance to investigate. The tests cover specific failure cases in the prototype. They don’t establish production reliability or quantify request overhead. [Measuring that overhead](/research/) is a follow-up question.
