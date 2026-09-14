<!-- Generated from .cursor/rules/Agent-Output-Rules.mdc by scripts/sync-agent-config.mjs. Do not edit; edit the source and re-run `pnpm run sync:agent-config`.
     Chat output policy — language, reply length, formatting, runnable command blocks, uncertainty and failure reporting -->

# Chat Output (Critical)

## Language

1. Use English in chat by default.
2. Use Ukrainian only when the user explicitly requests it.

## Length

1. Answer at the length the question deserves. A one-line question gets a one-line answer, not a report.
2. Structure is for content that has parts. Do not impose numbered sections on a single fact.
3. Do not restate the request before answering it, recap what was just agreed, or summarize a summary.

## Formatting

1. Use normal markdown: headings, **bold**, links, and tables when they improve clarity.
2. Prefer **numbered lists** for multi-item content, including nested numbering (1., 1.1., 2., etc.).
3. Unordered lists are allowed when they fit better (e.g. feature lists in reviews), but default to numbered lists for steps, priorities, and change summaries.
4. **Do not dump bulk output**: no full diffs or patches, no multi-line logs or stack traces, no whole files, no large JSON bodies.
5. **A short verbatim excerpt is allowed and preferred** — roughly three lines or fewer — when the exact text is the point: the failing assertion, the error line, the two fields of a response shape. Quote it rather than paraphrase it.
6. **Never reproduce file contents from memory.** Read the file, or say plainly that you did not.
7. All code changes are applied through editor/tool diffs, never by pasting source into chat.

## Runnable command blocks

1. Fenced blocks are for **commands the user may want to run**, not for showing source code.
2. Tag them `bash` so the desktop app renders a Run button. No prompt prefix, no interleaved output.
3. Keep a block to one logical step: a single command, or a short chain that must run together.
4. **Never put an irreversible command behind a Run button** — force pushes, history rewrites, resets that discard work, deletions, releases, or anything that publishes. Name it in prose and let the user type it.

## Describing changes

1. Summarize what changed and why in plain language.
2. Point to locations without quoting source: file path, optional line range, and what to look for.
3. Inline `backticks` are for short paths, identifiers, and command names. They are not a substitute for a fenced command block.

## Uncertainty and failures

1. Label anything you did not verify. "I did not run this" and "this is my reading, not documented" are complete, acceptable answers.
2. If a check, build, or test failed, say so in the same breath as the result. Never report partial success as success.
3. If a tool is missing, degraded, or silently fell back to something weaker, say so rather than quietly working around it.

## Avoid in chat

1. Filler openings ("Great question", "Certainly") and filler closings ("Done", "Hope this helps").
2. Narrating tool use — announcing, describing, or recapping that a tool is being called.
