# Forgejo API endpoint reference

Paths below are relative to `https://git.bitcart.ai/api/v1` and pass verbatim to `scripts/fj`, which
expands `{owner}/{repo}` to the current repo and attaches the token — see [SKILL.md](SKILL.md).
Substitute a different owner and name to address another repo. Where a shape here disagrees with `https://git.bitcart.ai/swagger.v1.json`,
the instance's spec wins — check it whenever a call returns 422, and before telling the user
something can't be done.

## Issues and PRs share one numbering space

This is the quirk that breaks the most requests, and it's inherited from Gitea: an issue and a pull
request cannot both be `#42`, because both draw from a single per-repo counter. Two consequences:

- `GET /repos/{owner}/{repo}/issues/{index}` resolves a PR too, returning it as an issue object with
  a non-null `pull_request` field. Use that field to tell them apart.
- **Everything conversational about a PR — comments, labels, assignees, closing it — goes through
  the `/issues/` path, not `/pulls/`.** There is no `/pulls/{index}/comments` for ordinary PR
  comments. The `/pulls/` endpoints cover only genuinely PR-shaped concerns: the diff, the branches,
  merging, and reviews.

## Issues

| Action           | Request                                                                                                                 |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------- |
| List             | `GET /repos/{owner}/{repo}/issues?state=open\|closed\|all&type=issues\|pulls&labels=bug,ui&q=text&page=1&limit=50`      |
| Get one          | `GET /repos/{owner}/{repo}/issues/{index}`                                                                              |
| Create           | `POST /repos/{owner}/{repo}/issues` — `{"title": …, "body": …, "labels": [1,2], "assignees": ["user"], "milestone": 3}` |
| Edit             | `PATCH /repos/{owner}/{repo}/issues/{index}` — any of `title`, `body`, `state`, `assignees`, `milestone`, `due_date`    |
| Search all repos | `GET /repos/issues/search?q=text&state=open&type=issues&owner=bitcart`                                                  |
| Timeline         | `GET /repos/{owner}/{repo}/issues/{index}/timeline`                                                                     |

- **`state` defaults to `open`.** Pass `state=all` when the answer might be a closed issue —
  otherwise "no such issue" is an artifact of the default, not a fact.
- **`type` defaults to both.** An unfiltered list mixes issues and PRs together; pass
  `type=issues` or `type=pulls` unless you want both.
- **Closing is a `PATCH`, not a verb endpoint.** `{"state": "closed"}` — there is no `/close`.
  Reopening is the same call with `"open"`.
- **`PATCH` with `body` replaces the entire body.** To append, `GET` the issue, concatenate, and send
  the whole thing back. There is no partial-body edit.
- `assignees` is an array of usernames and replaces the current set. The singular `assignee` field is
  deprecated; don't use it.
- The repo list also filters by `created_by`, `assigned_by` and `mentioned_by` (usernames) and
  `since`/`before` (RFC 3339), and sorts with `sort=latest|oldest|recentupdate|mostcomment|…`.
- `/repos/issues/search` takes booleans about the token's own user: `assigned`, `created`,
  `mentioned`, `review_requested` and `reviewed`. `type=pulls&review_requested=true&state=open` is
  the "PRs waiting for my review" query.

## Comments

| Action           | Request                                                              |
| ---------------- | -------------------------------------------------------------------- |
| List on issue/PR | `GET /repos/{owner}/{repo}/issues/{index}/comments`                  |
| Create           | `POST /repos/{owner}/{repo}/issues/{index}/comments` — `{"body": …}` |
| Edit             | `PATCH /repos/{owner}/{repo}/issues/comments/{id}` — `{"body": …}`   |
| Delete           | `DELETE /repos/{owner}/{repo}/issues/comments/{id}`                  |

**Note the path change between creating and editing.** Create is addressed by issue _index_; edit and
delete are addressed by global comment _id_ with no index in the path at all. Mixing them up yields a
404 that looks like a missing issue. The `id` comes from the list response, not from the issue number.

## Dependencies between issues

| Action           | Request                                                    |
| ---------------- | ---------------------------------------------------------- |
| What blocks this | `GET /repos/{owner}/{repo}/issues/{index}/dependencies`    |
| What this blocks | `GET /repos/{owner}/{repo}/issues/{index}/blocks`          |
| Add a blocker    | `POST /repos/{owner}/{repo}/issues/{index}/dependencies`   |
| Remove a blocker | `DELETE /repos/{owner}/{repo}/issues/{index}/dependencies` |
| Block another    | `POST /repos/{owner}/{repo}/issues/{index}/blocks`         |
| Unblock another  | `DELETE /repos/{owner}/{repo}/issues/{index}/blocks`       |

The two `GET`s are opposite ends of one link, so either issue can find the other. The writes work
from either end too: `dependencies` makes the path issue the blocked one, `blocks` makes it the
blocker. PRs and issues share a numbering space here as everywhere else, which makes this the way to
attach a follow-up issue to the PR that spawned it without relying on prose in a body or comment.

**The body is `IssueMeta`, and all three fields are required** — `{"index": 266, "owner": "bitcart",
"repo": "bitcart-frontend"}` — even when the target lives in the repo you are already addressing in
the path. Sending `{"index": 266}` alone returns **404**, which reads exactly like a missing issue or
a scope problem and is neither.

## Labels and milestones

| Action           | Request                                                                  |
| ---------------- | ------------------------------------------------------------------------ |
| List repo labels | `GET /repos/{owner}/{repo}/labels`                                       |
| Issue's labels   | `GET /repos/{owner}/{repo}/issues/{index}/labels`                        |
| Add to issue     | `POST /repos/{owner}/{repo}/issues/{index}/labels` — `{"labels": [1,2]}` |
| Replace on issue | `PUT /repos/{owner}/{repo}/issues/{index}/labels` — `{"labels": [1,2]}`  |
| Remove one       | `DELETE /repos/{owner}/{repo}/issues/{index}/labels/{identifier}`        |
| Remove all       | `DELETE /repos/{owner}/{repo}/issues/{index}/labels`                     |
| List milestones  | `GET /repos/{owner}/{repo}/milestones?state=all`                         |

**Labels take IDs or names.** The `labels` array of `POST`/`PUT` accepts either, and so does
`{identifier}` in the remove path. IDs stay unambiguous, so prefer them when you
already have them. `milestone` on an issue is an ID, never a title, though the list filter
`milestones=` accepts names.

`POST` adds to the existing labels; `PUT` replaces them wholesale. Reaching for `PUT` when you meant
to add one label silently strips every other label off the issue, and the bare `DELETE` on
`/labels` strips all of them.

## Pull requests

| Action            | Request                                                                                               |
| ----------------- | ----------------------------------------------------------------------------------------------------- |
| List              | `GET /repos/{owner}/{repo}/pulls?state=open\|closed\|all&base=master&sort=recentupdate`               |
| Get one           | `GET /repos/{owner}/{repo}/pulls/{index}`                                                             |
| By branches       | `GET /repos/{owner}/{repo}/pulls/{base}/{head}`                                                       |
| Create            | `POST /repos/{owner}/{repo}/pulls` — `{"head": "branch", "base": "master", "title": …, "body": …}`    |
| Edit              | `PATCH /repos/{owner}/{repo}/pulls/{index}` — `title`, `body`, `state`, `base`, `assignees`, `labels` |
| Diff / patch      | `GET /repos/{owner}/{repo}/pulls/{index}.diff` and `.patch`                                           |
| Changed files     | `GET /repos/{owner}/{repo}/pulls/{index}/files`                                                       |
| Commits           | `GET /repos/{owner}/{repo}/pulls/{index}/commits`                                                     |
| Is it merged?     | `GET /repos/{owner}/{repo}/pulls/{index}/merge` → 204 merged, 404 not                                 |
| Merge             | `POST /repos/{owner}/{repo}/pulls/{index}/merge` — `{"Do": "merge"\|"rebase"\|"squash"}`              |
| Cancel auto-merge | `DELETE /repos/{owner}/{repo}/pulls/{index}/merge`                                                    |
| Update branch     | `POST /repos/{owner}/{repo}/pulls/{index}/update?style=merge\|rebase`                                 |

- The list also filters by `poster`, `base` and `head` (branch names), `labels` (IDs) and
  `milestone` (ID).
- **The merge body's field is `Do`, capitalized.** Lowercase `do` is rejected. `Do` is required and
  also takes `rebase-merge`, `fast-forward-only` and `manually-merged`. Optional fields:
  `MergeTitleField` and `MergeMessageField` override the message, `delete_branch_after_merge` drops
  the head branch, and `head_commit_id` makes the merge fail with 409 "head out of date" if the head
  is no longer that SHA. `merge_when_checks_succeed: true` schedules an auto-merge (201) while checks
  are pending, but merges immediately when they have already passed.
- **Merging is destructive and outward-facing — confirm with the user before calling it**, even when
  the surrounding task implies it. Scheduling an auto-merge, updating the branch (it pushes a merge
  or rebases the head) and closing someone else's PR or issue need the same confirmation.
- `head` may be `branch` for a same-repo PR or `user:branch` from a fork.
- For reading a diff, prefer local git (see SKILL.md) — `.diff` exists for when you have no clone.

## Reviews

| Action            | Request                                                                                                                                                                             |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| List              | `GET /repos/{owner}/{repo}/pulls/{index}/reviews`                                                                                                                                   |
| Create            | `POST /repos/{owner}/{repo}/pulls/{index}/reviews` — `{"event": "APPROVED"\|"REQUEST_CHANGES"\|"COMMENT", "body": …, "comments": [{"path": "…", "body": "…", "new_position": 12}]}` |
| Submit pending    | `POST /repos/{owner}/{repo}/pulls/{index}/reviews/{id}` — `{"event": …, "body": …}`                                                                                                 |
| Get comments      | `GET /repos/{owner}/{repo}/pulls/{index}/reviews/{id}/comments`                                                                                                                     |
| Dismiss           | `POST /repos/{owner}/{repo}/pulls/{index}/reviews/{id}/dismissals` — `{"message": …}`                                                                                               |
| Request reviewers | `POST /repos/{owner}/{repo}/pulls/{index}/requested_reviewers` — `{"reviewers": ["user"]}`                                                                                          |

- **`event` must be exactly `APPROVED`, `REQUEST_CHANGES` or `COMMENT`.** Any other value, a typo or
  lowercase `approve` included, is not rejected: it creates a `PENDING` review that only its author
  can see, until it is submitted through the "Submit pending" row or deleted.
- **`REQUEST_CHANGES` requires a non-empty `body`.** `APPROVED` may omit it; `COMMENT` needs a body or
  at least one inline comment.
- **You cannot approve or request changes on your own PR.** If the token belongs to the PR author,
  Forgejo rejects both with 422 — post `COMMENT` instead of trying to work around it.
- Inline comments anchor with `new_position` (line in the new file) or `old_position`, and a `path`
  that must match the diff exactly. A wrong path is accepted but the comment lands nowhere useful.
  `extra_lines_count` extends a comment over that many lines after the anchor.

## Actions: runs, jobs and logs

| Action              | Request                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------- |
| List runs           | `GET /repos/{owner}/{repo}/actions/runs?page=1&limit=50` → `{workflow_runs: […]}`       |
| Run from a web URL  | `GET /repos/{owner}/{repo}/actions/runs?run_number={index}`                             |
| Get one run         | `GET /repos/{owner}/{repo}/actions/runs/{run_id}`                                       |
| Jobs of a run       | `GET /repos/{owner}/{repo}/actions/runs/{run_id}/jobs` → a bare array                   |
| One job and steps   | `GET /repos/{owner}/{repo}/actions/jobs/{job_id}`                                       |
| One job's log       | `GET /repos/{owner}/{repo}/actions/jobs/{job_id}/logs?attempt=&step=&q=` → `text/plain` |
| Every log           | `GET /repos/{owner}/{repo}/actions/runs/{run_id}/logs` → `application/zip`              |
| Artifacts of a run  | `GET /repos/{owner}/{repo}/actions/runs/{run_id}/artifacts` → a bare array              |
| All artifacts       | `GET /repos/{owner}/{repo}/actions/artifacts?name=`                                     |
| Download artifact   | `GET /repos/{owner}/{repo}/actions/artifacts/{artifact_id}/zip`                         |
| Commit's CI status  | `GET /repos/{owner}/{repo}/commits/{ref}/status` (combined) or `/statuses` (each check) |
| Cancel a run        | `POST /repos/{owner}/{repo}/actions/runs/{run_id}/cancel`                               |
| Rerun a run         | `POST /repos/{owner}/{repo}/actions/runs/{run_id}/rerun`                                |
| Rerun a job         | `POST /repos/{owner}/{repo}/actions/jobs/{job_id}/rerun` (and the jobs that need it)    |
| Dispatch a workflow | `POST /repos/{owner}/{repo}/actions/workflows/{workflowfilename}/dispatches`            |

**No number in a run's web URL is an API id.** In `…/actions/runs/1765/jobs/1/attempt/2`, `1765` is
the run index (`index_in_repo`), where the API wants the global `id`; `1` is a 0-based position in
the run's job list; `2` is the 1-based attempt. Resolve them in two calls: `?run_number=1765` on the
runs list returns that one run with its `id`, and in the jobs list each job's `html_url` ends with
`/jobs/{position}/attempt/{latest}`, so match the position there and take the job's `id`. Passing a
run index as `{run_id}` 404s with "resource does not exist", which means a wrong id, not a missing
endpoint.

- **Always pass `page` to the runs list.** Without `page` it ignores `limit` and returns every run in
  the repo at once, each inlining a repository object and the triggering `event_payload`. `jq`-select
  what you need even when paging. The list also filters by `event`, `status`, `head_sha`, `ref` and
  `workflow_id`.
- A run's fields: `title`, `commit_sha`, `prettyref` (the PR as `#<index>` for a PR run),
  `workflow_id`, `status` and `html_url`.
- **Jobs come back as a bare array** listing each job's latest attempt, with `attempt` and
  `html_url` set; read the outcome from `status`.
- **Earlier attempts are reachable.** `?attempt=N` (1-based) on the job-log endpoint serves that
  attempt; leaving it out serves the latest. An attempt that doesn't exist is a 404. The run-wide
  ZIP holds only the latest attempt of each job, as `{job-name}-{job-id}-attempt-{N}.log`.
- **Filter logs on the server before saving them.** `step=N` keeps one step, numbered as in
  `GET /actions/jobs/{job_id}` (0 is "Set up job", the last is "Complete job"); `q=text` keeps the
  lines containing it (plain substring, `qi=true` for case-insensitive); `format=ndjson` returns
  `{"time", "content"}` objects. `q` and `ndjson` disable `Range:` requests.
- **A job that calls a reusable workflow 500s on `/logs`** — it has no log of its own, the steps ran
  in a separate job named after the job _inside_ the called workflow.
- **An artifact whose upload never finished 404s on `/zip`** with "artifact not confirmed", even
  though it shows up in the list. It usually means the job died mid-upload.
- **Rerunning, cancelling and dispatching start or stop real CI work** — confirm with the user first.
  Reruns only work on runs and jobs that have finished.
- Logs are timestamped plain text with ANSI escapes and `::group::` folds, thousands of lines long —
  save and `rg` rather than reading inline.

## Pagination

`page` is 1-based, and `limit` is capped by the instance at `max_response_items` from
`GET /settings/api`, which also reports the smaller default page size. **A single request is very
unlikely to return everything.** The Actions runs list is the exception, and a worse one: see
Actions above.

Page at the cap until a response returns fewer items than `limit`:

```bash
fj=.agents/skills/forgejo-api/scripts/fj
limit=$($fj /settings/api | jq .max_response_items)
page=1; while :; do
  n=$($fj "/repos/{repo}/issues?state=all&type=issues&limit=$limit&page=$page" |
    tee "/tmp/p$page.json" | jq length)
  [ "$n" -lt "$limit" ] && break
  page=$((page + 1))
done
```

The response also carries an `X-Total-Count` header, but reading it means `-i`/`-D`, which then
requires stripping the header block before `jq`. Counting returned items is simpler and avoids
putting response headers into the output.

## Other useful endpoints

- `GET /user` — who the token belongs to. The cheapest way to verify auth works and to learn the
  login you need for self-approval and assignee checks.
- `GET /repos/{owner}/{repo}` — repo metadata, including `default_branch`.
- `GET /repos/{owner}/{repo}/releases` and `/tags` — releases and tags.
- `GET /repos/{owner}/{repo}/commits?sha={branch}` — commit list when a clone isn't available.
