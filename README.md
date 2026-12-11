# counselguide

Counselor directory, services, locations, fees and practice library reads, rebuilt. counselguide is a local forwarding client for the hosted MCP service at mcp.foundationscounselingllc.com: it answers `tools/list` on your own machine from the captured tool definitions and forwards every call to the service, returning the answers exactly as they come back.

## The tools

- **`get_practice_info`** — Facts about Foundations Counseling LLC, a private-pay, talk-therapy practice in Northern Colorado with offices in Fort Collins (2), Loveland, and Windsor, plus online sessions: what it offers, what it does not provide, payment model, languages, and how to start.
- **`find_counselors`** — List Foundations counselors, optionally filtered by service (use list_services for ids), office, Spanish-language counseling, online sessions, or the client's age.
- **`get_counselor`** — Published profile for one Foundations counselor: credentials as listed, offices, ages and populations served, therapies, education, services and approaches, and profile URL. Required: `id`.
- **`list_services`** — All talk-therapy services Foundations lists, grouped the way the website groups them: who we help, what we help with, and how we work (approaches).
- **`get_service`** — One service: summary, page URL, which counselors list it on their profiles, and which offices they practice in. Required: `id`.
- **`get_locations`** — The four Foundations offices (Fort Collins Horsetooth Road, Fort Collins Harmony Road, Loveland, Windsor): addresses, hours, phone, map links, and which counselors practice at each.
- **`get_fees_and_insurance`** — Session fee, free first consultation, private-pay model, insurance (not in-network; documentation provided for out-of-network reimbursement), accepted payment methods including HSA and FSA, and the cancellation policy, exactly as Foundations publishes them.
- **`how_to_start`** — The steps to begin counseling at Foundations, in order: reach out and share what you need, get matched with a counselor, have a free consultation with that matched counselor, then begin sessions.
- **`check_availability`** — Practice-level availability for new clients, optionally for one office or online.
- **`search_library`** — Search Foundations' Healing Library of mental health articles (general education reviewed by the practice, not clinical advice). Required: `query`.

## Install and run

As an MCP server via npm:

```bash
npx -y @reneturcios/counselguide mcp
```

MCP client configuration:

```json
{
  "mcpServers": {
    "counselguide": {
      "command": "npx",
      "args": ["-y", "@reneturcios/counselguide", "mcp"]
    }
  }
}
```

As a container:

```bash
docker run -i ghcr.io/cloudcorprecords/counselguide
docker run --rm ghcr.io/cloudcorprecords/counselguide get_practice_info '<json-args>'
```

## CLI

One binary serves both the command line and the MCP server. Each tool is a subcommand taking a single JSON string with that tool's arguments:

```bash
counselguide get_practice_info '{}'
counselguide find_counselors '{}'
counselguide --version
```

Exit codes: `0` when the forwarded call succeeds, `1` when the upstream result is an error, and `2` for usage problems such as an unknown subcommand or a malformed JSON argument.

## Configuration

- `COUNSELGUIDE_MCP_URL` — Overrides the upstream endpoint. The default is the pinned hosted endpoint, `https://mcp.foundationscounselingllc.com/mcp`. (The override variable is a reconstruction added by this rebuild.)

The upstream registry record declares no headers on its remote, so counselguide sends no authentication header of any kind — the calls are keyless.

Upstream failures — a JSON-RPC error from the service, a non-2xx response, an unreadable body, or a request that fails outright — are reported to the caller as an error result whose text starts with `counselguide error:`.

## How forwarding works

The first forwarded call opens a session: an `initialize` request (protocol version `2025-03-26`), followed by a `notifications/initialized` notification, then the `tools/call` itself. If the service answers the initialize request with an `Mcp-Session-Id` header, that value is carried on every later request, and the open session is reused for the rest of the process. Replies are accepted either as plain JSON or as server-sent events. Successful results pass through verbatim, including any `isError` flag and any extra fields the service includes. The kept captured surface is 10 tools.

## Development

```bash
npm install
npm run build   # tsc -> dist/ (dist/cli.js is the bin)
npm test        # tsx --test test/*.test.ts — stubbed upstream, no network
npm run dev     # run the CLI from source
```

The test suite checks the served tool list against the captured fixture, exercises the session handshake and its reuse, asserts that no `Authorization` header is sent under any environment, and verifies that arguments go upstream untouched and results come back untouched.

## License

MIT — see `LICENSE`. Copyright (c) 2026 Rene Turcios.
