---
title: Trace releases
description: Send each release to an OpenTelemetry collector as one trace, and add spans from your own build, smoke and hook code.
kind: how-to
order: 10
early-preview: true
---

The release chain can send each release to an OpenTelemetry collector as one trace, with a span for each job and step. Use it to see where a release spends its time and which step failed.

Tracing runs in a workflow of its own, `otel-trace.yml`, once a release run completes. It never holds the next release, and a collector that is down never fails one. No release job receives your collector's credential.

## Turn tracing on

1. [Run the interview](adopt.md#run-the-interview), or [update the template with `--reanswer`](adopt.md#update-the-template), and answer Yes to "Send a trace of each release to an OpenTelemetry collector?" (`otel_tracing`).
2. Under **Settings** → **Secrets and variables** → **Actions**, set the variable `OTEL_EXPORTER_OTLP_ENDPOINT` to your collector's full traces URL for OTLP over HTTP, such as `https://collector.example.com/v1/traces`. It must start with `https://`.
3. If the collector needs a credential, set the secret `OTEL_EXPORTER_OTLP_HEADERS` to `name=value` pairs separated by commas. Percent-encode each value: a space is `%20`.

   ```text
   authorization=Bearer%20<token>,x-team=releases
   ```

The collector must accept OTLP as JSON. GitHub starts `otel-trace.yml` from your default branch, so merge the template's change before you expect a trace.

## Check that a trace arrived

After the next release, open its **Release telemetry** run in **Actions**. The run is green even when the collector refuses the trace, so read its steps:

1. **Trace the run** prints the trace's ID and how many spans it collected. Nothing is sent yet.
2. **Send the trace to the collector** prints `Exported the trace.` when the collector accepted it. A warning there says why it did not, or how many spans it refused.
3. Find the trace in your collector by its ID.

## What a trace holds

Every run of a release has the same trace ID: **Release** and, with service approval, **Promote release** or **Abandon release**.

| Span | One for each |
| --- | --- |
| `release.run`, `promote.run` or `abandon.run` | Attempt of a run |
| The job's name | Job, under its run |
| The step's name | Step that ran, under its job |

The run's span carries `release.tag`, `release.commit`, `repository.full_name` and `github.run_id`. Each span carries GitHub's `github.conclusion`, and a failed one has an error status. The resource is `service.name` `release-chain`.

When you abandon a release by a tag other than the one **Release** ran at, the abandonment has a trace of its own.

The approval service at `release.intentional.foo` uses the same trace ID for its own spans, but it sends them to its operator's collector, not to yours. In your trace, the wait for approval is the time between **Release** and **Promote release**.

## Add spans from your own code

The jobs that run your build and smoke test actions set `TRACEPARENT`, the [W3C trace context](https://www.w3.org/TR/trace-context/#traceparent-header) of the release. Write spans as OTLP JSON and upload them as an artifact named `otel-spans-<run attempt>-<name>`, where `<name>` is different for each job. Your code needs no address or credential.

This step in a build action records how long a compile took:

```yaml
- name: Compile
  shell: bash
  run: |
    start="$(date +%s)000000000"
    make release
    end="$(date +%s)000000000"
    IFS=- read -r _ trace_id parent_id _ <<<"${TRACEPARENT:-}"
    mkdir -p "$RUNNER_TEMP/spans"
    jq -n --arg trace "$trace_id" --arg parent "$parent_id" --arg id "$(openssl rand -hex 8)" \
      --arg start "$start" --arg end "$end" '
      {resourceSpans: [{scopeSpans: [{spans: [{
        traceId: $trace, spanId: $id, parentSpanId: $parent, name: "compile", kind: 1,
        startTimeUnixNano: $start, endTimeUnixNano: $end,
        attributes: [{key: "profile", value: {stringValue: "release"}}]
      }]}]}]}' >"$RUNNER_TEMP/spans/compile.json"
- uses: actions/upload-artifact@v7
  continue-on-error: true
  with:
    name: otel-spans-${{ github.run_attempt }}-${{ inputs.target }}
    path: ${{ runner.temp }}/spans/
    if-no-files-found: ignore
```

`TRACEPARENT` is empty when the release is not traced, so do not let your build depend on it.

Anyone who can read the repository's artifacts can read these spans. Put no secret in them.

`otel-trace.yml` reads the files as untrusted data. It keeps each span's name, kind, times, status, parent and plain attributes, and leaves out events, links and lists. It reads up to 100 files of 1 MiB and 2,000 spans for each run, 64 attributes for each span and 1,024 characters for each value. A span whose parent is not in the trace, such as one from an earlier attempt, moves under the run.

## Add spans from a release hook

A hook receives the trace context only when it asks for it. Add `traceparent-input=` to its line in the interview, after `tag-input=` if it has one:

```text
docs publish-docs.yml app follows=github-release traceparent-input=traceparent
```

Declare the input, and set `TRACEPARENT` in the jobs that add spans:

```yaml
on:
  workflow_call:
    inputs:
      traceparent:
        type: string
        required: false

jobs:
  publish:
    runs-on: ubuntu-latest
    env:
      TRACEPARENT: ${{ inputs.traceparent }}
```

`OTEL_EXPORTER_OTLP_HEADERS` is reserved for `otel-trace.yml`. The interview refuses it in a hook's `secrets=` and in the Linux package submit action's secrets.

## When a trace is missing

A problem is a warning in the **Release telemetry** run, which always succeeds.

| The run says | Do this |
| --- | --- |
| The job is skipped | Set the variable `OTEL_EXPORTER_OTLP_ENDPOINT`. |
| `saved no trace context` | Nothing, when the run claimed no release. Otherwise read **Save the release's trace context** in the release run. |
| `The collector answered HTTP 404` | Give the full traces URL, which often ends in `/v1/traces`. |
| `The collector answered HTTP 401` or `403` | Check the credential in `OTEL_EXPORTER_OTLP_HEADERS`. |
| `is not a list of name=value pairs` | Percent-encode the values, and separate the pairs with commas. |
