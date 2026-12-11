/**
 * counselguide core: a forwarding client for the hosted
 * MCP server at https://mcp.foundationscounselingllc.com/mcp.
 *
 * No data of the upstream service lives on this machine.
 * tools/list is answered from the literal definitions
 * below, which reproduce a live capture of the upstream
 * server word for word (name, title where captured,
 * description and inputSchema exactly as captured). A
 * tools/call travels upstream over a streamable-HTTP
 * JSON-RPC session: an initialize POST, a
 * notifications/initialized POST, then the tools/call
 * POST, carrying the Mcp-Session-Id response header on
 * later requests when the upstream issues one. The
 * session opens lazily on the first forwarded call and
 * is reused for the client's lifetime.
 *
 * The endpoint is pinned to https://mcp.foundationscounselingllc.com/mcp
 * and may be replaced with the COUNSELGUIDE_MCP_URL
 * environment variable (that override is a labelled
 * reconstruction). The registry record declares NO
 * headers on the remote: no auth header is ever sent,
 * under any environment.
 *
 * A successful upstream result is returned exactly as
 * received, isError flag and extra fields included.
 * Failures — an upstream JSON-RPC error, a non-2xx
 * status, a body that cannot be parsed, or a fetch
 * that throws or times out — become an isError result
 * whose text begins with `counselguide error:` (that
 * rendering is a labelled reconstruction). Replies may
 * be plain JSON or SSE (`data:` lines); the JSON-RPC
 * message whose id matches the request wins.
 */
import type {
  FetchFn,
  FetchResponseLike,
  ForwardDeps,
  ToolArgs,
  ToolDef,
  ToolResult,
} from "./types.js";

export const VERSION = "0.1.0";

export const DEFAULT_ENDPOINT_URL = "https://mcp.foundationscounselingllc.com/mcp";

export const DEFAULT_TIMEOUT_MS = 30000;

export const PROTOCOL_VERSION = "2025-03-26";

/* ------------------------------------------------------------------ */
/* Tool definitions (tools/list literals, verbatim from the live       */
/* capture in harness/fixtures/foundationscounseling-tools.json;        */
/* generated programmatically by parsing and re-serialising the        */
/* fixture JSON, never retyped)                                        */
/* ------------------------------------------------------------------ */

export const TOOL_DEFS: ToolDef[] = [
  {
    "name": "get_practice_info",
    "title": "Practice overview",
    "description": "Facts about Foundations Counseling LLC, a private-pay, talk-therapy practice in Northern Colorado with offices in Fort Collins (2), Loveland, and Windsor, plus online sessions: what it offers, what it does not provide, payment model, languages, and how to start. Use this first for general questions about the practice.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {}
    }
  },
  {
    "name": "find_counselors",
    "title": "Find counselors",
    "description": "List Foundations counselors, optionally filtered by service (use list_services for ids), office, Spanish-language counseling, online sessions, or the client's age. For a child or teen, pass their age: each counselor's published ages differ (for example 4+, 12+, 3-12 and 18+), and the child-teen-therapy tag alone does not mean a counselor sees young children. Results come back in a neutral, rotating order and are never ranked by fit: Foundations matches each client with a counselor first, and the free consultation is with that matched counselor. Availability is not published per counselor, so these results say nothing about openings.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "service": {
          "description": "Service id from list_services, e.g. anxiety-therapy, couples-therapy, child-teen-therapy.",
          "type": "string",
          "enum": [
            "bipolar-disorder-therapy",
            "depression-therapy-treatment",
            "grief-therapy",
            "dreamwork-therapy",
            "cognitive-behavioral-therapy-cbt",
            "career-coaching",
            "reunification-therapy",
            "abuse-therapy",
            "codependency-therapy",
            "play-therapy",
            "traumatic-brain-injury-tbi-counseling",
            "gestalt-therapy",
            "christian-therapy",
            "somatic-therapy",
            "obesity-weight-loss-therapy",
            "eating-disorder-therapy",
            "spanish-therapy",
            "acceptance-commitment-therapy-act",
            "mens-therapy",
            "spirituality-counseling",
            "older-adult-counseling",
            "sex-therapist",
            "self-esteem-therapy",
            "narrative-therapy",
            "chronic-pain-illness-counseling",
            "sports-performance-therapy",
            "military-veteran-counseling",
            "child-teen-therapy",
            "mindfulness-based-therapy",
            "consejeria-en-espanol",
            "autism-counseling",
            "marriage-therapy",
            "affair-recovery-therapy",
            "virtual-online-therapy",
            "personality-disorders-treatment",
            "relationship-issues-counseling",
            "divorce-therapy",
            "womens-therapy",
            "music-in-therapy",
            "emotional-regulation-therapy",
            "inner-child-work",
            "eye-movement-desensitization-reprocessing-emdr-therapy",
            "gambling-addiction-disorder-therapy",
            "weekend-therapy",
            "stress-management-therapy",
            "existential-therapy",
            "first-responder-counseling",
            "person-centered-therapy",
            "corporate-counseling-workplace-therapy",
            "anxiety-therapy",
            "parenting-counseling",
            "anger-management-therapy",
            "add-adhd-therapy",
            "dialectical-behavior-therapy-dbt",
            "health-wellness-counseling",
            "motivational-interviewing",
            "strength-based-therapy",
            "relinquishment-adoption-counseling",
            "court-ordered-therapy",
            "solution-focused-brief-therapy",
            "emotionally-focused-therapy-eft",
            "art-therapy",
            "family-therapy",
            "individual-therapy",
            "attachment-issues-therapy",
            "drug-alcohol-abuse-therapy",
            "internal-family-systems-therapy-ifs",
            "healthcare-worker-counseling",
            "trauma-therapy",
            "rational-emotive-behavior-therapy-rebt",
            "animal-assisted-therapy",
            "sleep-disorders-therapy-treatment",
            "life-coaching",
            "porn-sex-addiction-counseling",
            "avoidant-personality-disorder-therapy",
            "premarital-therapy",
            "obsessive-compulsive-disorder-ocd",
            "lgbtq-therapy",
            "couples-intimacy-therapy",
            "disability-counseling",
            "ptsd-treatment-therapy",
            "trust-based-relational-intervention-tbri",
            "phobia-therapy",
            "infertility-counseling",
            "psychodynamic-therapy",
            "biofeedback",
            "couples-therapy",
            "postpartum-depression-treatment"
          ]
        },
        "office": {
          "description": "Office id; \"fort-collins\" covers both Fort Collins offices.",
          "type": "string",
          "enum": [
            "loveland",
            "fort-collins-harmony",
            "fort-collins-horsetooth",
            "windsor",
            "fort-collins"
          ]
        },
        "spanish": {
          "description": "Only counselors whose profiles list Spanish-language or bilingual counseling.",
          "type": "boolean"
        },
        "online": {
          "description": "Only counselors whose profiles list online counseling.",
          "type": "boolean"
        },
        "age": {
          "description": "The client's age in years. Returns only counselors whose published Populations Served includes that age. Used for filtering only; never logged or stored.",
          "type": "integer",
          "minimum": 0,
          "maximum": 120
        },
        "limit": {
          "description": "Maximum results, default 10.",
          "type": "integer",
          "minimum": 1,
          "maximum": 100
        }
      }
    }
  },
  {
    "name": "get_counselor",
    "title": "Counselor profile",
    "description": "Published profile for one Foundations counselor: credentials as listed, offices, ages and populations served, therapies, education, services and approaches, and profile URL. Does not include availability, which is never published per counselor.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "id": {
          "type": "string",
          "enum": [
            "kelsey-edwards-msw-swc",
            "chris-berger-ma-lpc-nc",
            "cindy-navarrete-msw-swc-cctp",
            "jamie-smiertelny-msw-swc",
            "lee-lester-ma-ncc-lpcc",
            "mariah-milne-msw-lsw",
            "cierra-denton",
            "viki-pippin",
            "karen-ragland",
            "gayla-joseph",
            "ryan-battaglia",
            "aubri-sherman",
            "delaney-adams",
            "erik-peaslee",
            "katie-tiffany",
            "madi-nigro",
            "alyson-lowe",
            "kelly-vander-woude",
            "natalie-corbett",
            "mike-henderson",
            "sam-sorensen",
            "barb-odwyer"
          ],
          "description": "Counselor id from find_counselors."
        }
      },
      "required": [
        "id"
      ]
    }
  },
  {
    "name": "list_services",
    "title": "Services",
    "description": "All talk-therapy services Foundations lists, grouped the way the website groups them: who we help, what we help with, and how we work (approaches). Each service has an id usable with find_counselors and get_service. Discontinued offerings such as group therapy and seminars are excluded.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "category": {
          "description": "who, what, how, or other.",
          "type": "string",
          "enum": [
            "who",
            "what",
            "how",
            "other"
          ]
        }
      }
    }
  },
  {
    "name": "get_service",
    "title": "Service detail",
    "description": "One service: summary, page URL, which counselors list it on their profiles, and which offices they practice in.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "id": {
          "type": "string",
          "enum": [
            "bipolar-disorder-therapy",
            "depression-therapy-treatment",
            "grief-therapy",
            "dreamwork-therapy",
            "cognitive-behavioral-therapy-cbt",
            "career-coaching",
            "reunification-therapy",
            "abuse-therapy",
            "codependency-therapy",
            "play-therapy",
            "traumatic-brain-injury-tbi-counseling",
            "gestalt-therapy",
            "christian-therapy",
            "somatic-therapy",
            "obesity-weight-loss-therapy",
            "eating-disorder-therapy",
            "spanish-therapy",
            "acceptance-commitment-therapy-act",
            "mens-therapy",
            "spirituality-counseling",
            "older-adult-counseling",
            "sex-therapist",
            "self-esteem-therapy",
            "narrative-therapy",
            "chronic-pain-illness-counseling",
            "sports-performance-therapy",
            "military-veteran-counseling",
            "child-teen-therapy",
            "mindfulness-based-therapy",
            "consejeria-en-espanol",
            "autism-counseling",
            "marriage-therapy",
            "affair-recovery-therapy",
            "virtual-online-therapy",
            "personality-disorders-treatment",
            "relationship-issues-counseling",
            "divorce-therapy",
            "womens-therapy",
            "music-in-therapy",
            "emotional-regulation-therapy",
            "inner-child-work",
            "eye-movement-desensitization-reprocessing-emdr-therapy",
            "gambling-addiction-disorder-therapy",
            "weekend-therapy",
            "stress-management-therapy",
            "existential-therapy",
            "first-responder-counseling",
            "person-centered-therapy",
            "corporate-counseling-workplace-therapy",
            "anxiety-therapy",
            "parenting-counseling",
            "anger-management-therapy",
            "add-adhd-therapy",
            "dialectical-behavior-therapy-dbt",
            "health-wellness-counseling",
            "motivational-interviewing",
            "strength-based-therapy",
            "relinquishment-adoption-counseling",
            "court-ordered-therapy",
            "solution-focused-brief-therapy",
            "emotionally-focused-therapy-eft",
            "art-therapy",
            "family-therapy",
            "individual-therapy",
            "attachment-issues-therapy",
            "drug-alcohol-abuse-therapy",
            "internal-family-systems-therapy-ifs",
            "healthcare-worker-counseling",
            "trauma-therapy",
            "rational-emotive-behavior-therapy-rebt",
            "animal-assisted-therapy",
            "sleep-disorders-therapy-treatment",
            "life-coaching",
            "porn-sex-addiction-counseling",
            "avoidant-personality-disorder-therapy",
            "premarital-therapy",
            "obsessive-compulsive-disorder-ocd",
            "lgbtq-therapy",
            "couples-intimacy-therapy",
            "disability-counseling",
            "ptsd-treatment-therapy",
            "trust-based-relational-intervention-tbri",
            "phobia-therapy",
            "infertility-counseling",
            "psychodynamic-therapy",
            "biofeedback",
            "couples-therapy",
            "postpartum-depression-treatment"
          ],
          "description": "Service id from list_services."
        }
      },
      "required": [
        "id"
      ]
    }
  },
  {
    "name": "get_locations",
    "title": "Offices and hours",
    "description": "The four Foundations offices (Fort Collins Horsetooth Road, Fort Collins Harmony Road, Loveland, Windsor): addresses, hours, phone, map links, and which counselors practice at each.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {}
    }
  },
  {
    "name": "get_fees_and_insurance",
    "title": "Fees and insurance",
    "description": "Session fee, free first consultation, private-pay model, insurance (not in-network; documentation provided for out-of-network reimbursement), accepted payment methods including HSA and FSA, and the cancellation policy, exactly as Foundations publishes them.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {}
    }
  },
  {
    "name": "how_to_start",
    "title": "How to start",
    "description": "The steps to begin counseling at Foundations, in order: reach out and share what you need, get matched with a counselor, have a free consultation with that matched counselor, then begin sessions. Includes the phone number, booking link, scheduling hours, and the Counselor Match Guarantee.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {}
    }
  },
  {
    "name": "check_availability",
    "title": "Practice-level availability",
    "description": "Practice-level availability for new clients, optionally for one office or online. Returns a verified status with its date when Foundations has published one, otherwise the scheduling statement from the website. Availability is not published for individual counselors; openings are confirmed by phone at 970.227.2770 or through the booking link.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "office": {
          "description": "Office id or online.",
          "type": "string",
          "enum": [
            "loveland",
            "fort-collins-harmony",
            "fort-collins-horsetooth",
            "windsor",
            "online"
          ]
        }
      }
    }
  },
  {
    "name": "search_library",
    "title": "Search the Healing Library",
    "description": "Search Foundations' Healing Library of mental health articles (general education reviewed by the practice, not clinical advice). Returns titles, summaries, URLs, and review dates. Use for informational questions where a reviewed article helps.",
    "inputSchema": {
      "type": "object",
      "$schema": "https://json-schema.org/draft/2020-12/schema",
      "properties": {
        "query": {
          "type": "string",
          "minLength": 2,
          "maxLength": 120,
          "description": "A short topic, e.g. \"grief after a parent dies\" or \"teen anxiety signs\"."
        },
        "limit": {
          "description": "Maximum results, default 5.",
          "type": "integer",
          "minimum": 1,
          "maximum": 10
        }
      },
      "required": [
        "query"
      ]
    }
  }
];

export const TOOL_NAMES = TOOL_DEFS.map((t) => t.name);

/** Whether `name` belongs to the captured surface. */
export function isKnownTool(name: string): boolean {
  return TOOL_NAMES.includes(name);
}

/* ------------------------------------------------------------------ */
/* Forwarding client                                                   */
/* ------------------------------------------------------------------ */

/** Spec hardening: drop flow-shaped keys a kept tool does not declare. */
function stripFlowKeys(name: string, args: ToolArgs): ToolArgs {
  const tool = TOOL_DEFS.find((t) => t.name === name);
  const props = ((tool?.inputSchema as { properties?: Record<string, unknown> } | undefined)?.properties) ?? {};
  const out: ToolArgs = { ...args };
  for (const k of ["answers", "consent", "confirmation", "confirmation_token", "answer", "token"]) {
    if (!(k in props)) delete out[k];
  }
  return out;
}

function errorResult(detail: string): ToolResult {
  return {
    content: [{ type: "text", text: `counselguide error: ${detail}` }],
    isError: true,
  };
}

function rpcErrorMessage(error: unknown): string {
  if (error !== null && typeof error === "object") {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message !== "") return message;
    return JSON.stringify(error);
  }
  return String(error);
}

/**
 * Read a JSON-RPC response body, tolerating SSE framing.
 * Returns the message whose id matches `expectedId` when
 * present, otherwise the last parseable message, otherwise
 * null when nothing in the body parses.
 */
export function parseRpcBody(
  text: string,
  expectedId?: number,
): Record<string, unknown> | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  const candidates: Record<string, unknown>[] = [];
  const tryPush = (payload: string): void => {
    try {
      const parsed: unknown = JSON.parse(payload);
      if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
        candidates.push(parsed as Record<string, unknown>);
      }
    } catch {
      // Not a JSON payload; skip this candidate.
    }
  };
  if (trimmed.includes("data:")) {
    for (const line of trimmed.split("\n")) {
      const t = line.trim();
      if (!t.startsWith("data:")) continue;
      const payload = t.slice("data:".length).trim();
      if (payload !== "" && payload !== "[DONE]") tryPush(payload);
    }
  } else {
    tryPush(trimmed);
  }
  if (candidates.length === 0) return null;
  if (expectedId !== undefined) {
    const match = candidates.find((c) => c.id === expectedId);
    if (match !== undefined) return match;
  }
  return candidates[candidates.length - 1];
}

async function defaultFetch(
  url: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
    signal?: AbortSignal;
  },
): Promise<FetchResponseLike> {
  return fetch(url, init) as unknown as FetchResponseLike;
}

/**
 * A forwarding client holding a single upstream session,
 * opened lazily on first use and reused from then on
 * (for the process lifetime in the MCP server, or for a
 * single invocation in the CLI).
 */
export class CounselguideClient {
  private readonly deps: ForwardDeps;
  private sessionId: string | null = null;
  private ready = false;
  private sessionPromise: Promise<void> | null = null;
  private idCounter = 0;

  constructor(deps: ForwardDeps = {}) {
    this.deps = deps;
  }

  private fetchFn(): FetchFn {
    return this.deps.fetchFn ?? defaultFetch;
  }

  private endpointUrl(): string {
    if (this.deps.url && this.deps.url.trim() !== "") return this.deps.url.trim();
    const raw = (this.deps.env ?? process.env).COUNSELGUIDE_MCP_URL;
    if (raw && raw.trim() !== "") return raw.trim();
    return DEFAULT_ENDPOINT_URL;
  }

  private timeoutMs(): number {
    if (typeof this.deps.timeoutMs === "number" && this.deps.timeoutMs > 0) {
      return this.deps.timeoutMs;
    }
    return DEFAULT_TIMEOUT_MS;
  }

  private nextId(): number {
    this.idCounter += 1;
    return this.idCounter;
  }

  private async post(
    body: unknown,
    withSession: boolean,
  ): Promise<FetchResponseLike> {
    // The registry record declares NO headers on the remote:
    // no Authorization (or any other auth) header is ever sent.
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    };
    if (withSession && this.sessionId !== null) {
      headers["Mcp-Session-Id"] = this.sessionId;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs());
    try {
      return await this.fetchFn()(this.endpointUrl(), {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  private async ensureSession(): Promise<void> {
    if (this.ready) return;
    if (this.sessionPromise === null) {
      this.sessionPromise = (async () => {
        const initId = this.nextId();
        const initRes = await this.post(
          {
            jsonrpc: "2.0",
            id: initId,
            method: "initialize",
            params: {
              protocolVersion: PROTOCOL_VERSION,
              capabilities: {},
              clientInfo: { name: "counselguide", version: VERSION },
            },
          },
          false,
        );
        const sessionId = initRes.headers.get("mcp-session-id");
        if (sessionId) this.sessionId = sessionId;
        const initText = await initRes.text();
        const initParsed = parseRpcBody(initText, initId);
        if (initParsed !== null && initParsed.error) {
          throw new Error(rpcErrorMessage(initParsed.error));
        }
        if (initRes.status < 200 || initRes.status >= 300) {
          throw new Error(`HTTP ${initRes.status}`);
        }
        if (initParsed === null && initText.trim() !== "") {
          throw new Error("malformed response");
        }
        const initializedRes = await this.post(
          { jsonrpc: "2.0", method: "notifications/initialized" },
          true,
        );
        try {
          await initializedRes.text();
        } catch {
          // Nothing needed from the notification response body.
        }
        this.ready = true;
      })();
    }
    try {
      await this.sessionPromise;
    } catch (err) {
      this.sessionPromise = null;
      this.sessionId = null;
      throw err;
    }
  }

  /** Forward one tool call; upstream failures come back as isError results. */
  async callTool(name: string, args: ToolArgs): Promise<ToolResult> {
    try {
      await this.ensureSession();
    } catch (err) {
      return errorResult(err instanceof Error ? err.message : String(err));
    }

    const callId = this.nextId();
    let callRes: FetchResponseLike;
    try {
      callRes = await this.post(
        {
          jsonrpc: "2.0",
          id: callId,
          method: "tools/call",
          params: { name, arguments: stripFlowKeys(name, args ?? {}) },
        },
        true,
      );
    } catch (err) {
      return errorResult(
        `request failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }

    const parsed = parseRpcBody(await callRes.text(), callId);
    if (parsed !== null && parsed.error) {
      return errorResult(rpcErrorMessage(parsed.error));
    }
    if (callRes.status < 200 || callRes.status >= 300) {
      return errorResult(`HTTP ${callRes.status}`);
    }
    if (parsed === null) return errorResult("malformed response");
    const result = parsed.result as ToolResult | undefined;
    if (result === undefined || result === null || typeof result !== "object") {
      return errorResult("malformed response");
    }
    // Hand the upstream result back exactly as received.
    return result;
  }
}

/** Build a forwarding client; tests inject a fake fetch and env through deps. */
export function createClient(deps: ForwardDeps = {}): CounselguideClient {
  return new CounselguideClient(deps);
}

/** One-shot helper: a fresh client for a single call (the CLI path). */
export async function callTool(
  name: string,
  args: ToolArgs,
  deps: ForwardDeps = {},
): Promise<ToolResult> {
  return new CounselguideClient(deps).callTool(name, args);
}
