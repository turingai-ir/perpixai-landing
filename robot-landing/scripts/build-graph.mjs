// Builds the project knowledge graph in graphify-out/ (needs the `graphify` CLI: `uv tool install graphifyy`). No LLM, no network.
// 1) AST graph of the code and docs, 2) a semantic layer for what imports cannot show (funnel steps, Pixo's lines and audio,
// external services), 3) re-cluster, name the communities, regenerate graph.html and GRAPH_REPORT.md.
// Every id used by the semantic layer is checked against the graph, so a rename in the code fails here instead of going stale.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

process.chdir(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))
const graphify = (...args) => execFileSync('graphify', args, { stdio: 'inherit' })
const read = (path) => readFileSync(path, 'utf8')
const GRAPH = 'graphify-out/graph.json'

graphify('update', '.', '--force', '--no-cluster')
const graph = JSON.parse(read(GRAPH))
graph.links ??= graph.edges
delete graph.edges

// A previous run's layer is rebuilt from scratch.
graph.nodes = graph.nodes.filter((n) => n._origin !== 'semantic')
graph.links = graph.links.filter((l) => l._origin !== 'semantic')
const ids = new Set(graph.nodes.map((n) => n.id))

function node(id, label, source, type = 'concept') {
  ids.add(id)
  graph.nodes.push({ id, label, norm_label: label.toLowerCase(), file_type: type, source_file: source, _origin: 'semantic' })
}

function edge(from, to, relation, source, confidence = 'EXTRACTED') {
  for (const id of [from, to]) if (!ids.has(id)) throw new Error(`[graph] unknown node "${id}" (${relation}, ${source})`)
  const score = confidence === 'EXTRACTED' ? 1 : 0.8
  const meta = { confidence, confidence_score: score, weight: 1, source_file: source, _origin: 'semantic' }
  graph.links.push({ source: from, target: to, relation, ...meta })
}

// ── Funnel: the state machine in useConversation.ts ──────────────────────────────────────────────
const FLOW = 'src/flow/useConversation.ts'
const steps = {
  boot: 'intro',
  greet: 'first question: member or new?',
  greetBack: 'returning visitor',
  login: 'leaving to log in',
  newcomer: 'newcomer menu',
  phone: 'inline phone form',
  signup: 'leaving to sign up',
  demoPick: 'pick a demo',
  computing: 'demo running',
  reveal: 'demo result',
  ask: 'ask me anything',
  answer: 'answer + next steps',
  need: 'advisor: what do you need',
  volume: 'advisor: how much',
  offer: 'advisor: one plan to buy',
}
for (const [step, title] of Object.entries(steps)) {
  node(`step_${step}`, `Step ${step} — ${title}`, FLOW)
  edge(`step_${step}`, 'src_flow_useconversation_step', 'state_of', FLOW)
}
const transitions = [
  ['boot', 'greet', 'start'],
  ['boot', 'greetBack', 'start (returning)'],
  ['greet', 'login', 'toLogin'],
  ['greet', 'newcomer', 'asNewcomer'],
  ['greetBack', 'login', 'toLogin'],
  ['greetBack', 'newcomer', 'asNewcomer'],
  ['newcomer', 'phone', 'toPhone'],
  ['newcomer', 'demoPick', 'toDemo'],
  ['newcomer', 'need', 'startQuiz'],
  ['phone', 'signup', 'submitPhone'],
  ['demoPick', 'computing', 'runDemo'],
  ['computing', 'reveal', 'runDemo'],
  ['reveal', 'phone', 'toPhone'],
  ['reveal', 'demoPick', 'toDemo'],
  ['ask', 'answer', 'ask'],
  ['answer', 'need', 'startQuiz'],
  ['need', 'volume', 'chooseKind (content)'],
  ['need', 'offer', 'chooseKind (subtitle)'],
  ['volume', 'offer', 'chooseVolume'],
]
for (const [from, to, action] of transitions) edge(`step_${from}`, `step_${to}`, `transition: ${action}`, FLOW)

// ── Pixo's lines, intents and recordings, read from the code itself ──────────────────────────────
const DIALOGUE = 'src/content/dialogue.ts'
const script = read(DIALOGUE).split('const script = {')[1].split('} satisfies')[0]
for (const [, key, body] of script.matchAll(/^ {2}(\w+): \[(.*?)\],?$/gms)) {
  node(`line_${key}`, `Line ${key}`, DIALOGUE)
  edge(`line_${key}`, 'src_content_dialogue_script', 'entry_of', DIALOGUE)
  for (const [, audio, rest] of body.matchAll(/id: '([\w-]+)'([^}]*)/g)) {
    if (rest.includes('silent: true')) continue
    const file = `public/audio/fa/${audio}.mp3`
    if (!existsSync(file)) console.warn(`[graph] recorded line without audio: ${file}`)
    else {
      node(`audio_${audio}`, `${audio}.mp3`, file, 'document')
      edge(`line_${key}`, `audio_${audio}`, 'voiced_by', DIALOGUE)
    }
  }
}

const INTENTS = 'src/content/intents.ts'
for (const [, intent, key] of read(INTENTS).matchAll(/^ {2}(\w+): \{ line: '(\w+)'/gm)) {
  node(`intent_${intent}`, `Intent ${intent}`, INTENTS)
  edge('src_lib_intent_matchintent', `intent_${intent}`, 'recognises', 'src/lib/intent.ts')
  edge(`intent_${intent}`, `line_${key}`, 'answered_with', INTENTS)
}

// ── External services, data pipeline and runtime bridges ─────────────────────────────────────────
node('ext_api', 'Perpix API (api.perpixai.ir): plans, caption plans, models', 'src/lib/landing/fetch.ts')
node('ext_proxy', 'nginx proxy /api/landing/* (5 min cache, stale on error)', 'nginx.conf')
node('data_snapshot', 'landing-snapshot.json (prices baked at build)', 'src/data/landing-snapshot.json', 'document')
node('ext_auth', 'App sign-in /auth/login?phone=', 'src/lib/auth.ts')
node('ext_checkout', 'App /checkout → payment gateway', 'src/lib/auth.ts')
node('ext_clarity', 'Microsoft Clarity', 'src/lib/clarity.ts')
node('ext_datalayer', 'dataLayer (GTM / GA4)', 'src/lib/analytics.ts')
node('ext_storage', 'localStorage: returning visitor', 'src/lib/storage.ts')

edge('scripts_snapshot_landing', 'ext_api', 'fetches', 'scripts/snapshot-landing.mjs')
edge('scripts_snapshot_landing', 'data_snapshot', 'writes', 'scripts/snapshot-landing.mjs')
edge('src_lib_landing_server', 'data_snapshot', 'reads', 'src/lib/landing/server.ts')
edge('src_lib_landing_client_landingprovider', 'ext_proxy', 'refreshes_from', 'src/lib/landing/client.tsx')
edge('ext_proxy', 'ext_api', 'proxies', 'nginx.conf')
edge('src_lib_auth_signupurl', 'ext_auth', 'redirects_to', 'src/lib/auth.ts')
edge('src_lib_auth_loginurl', 'ext_auth', 'redirects_to', 'src/lib/auth.ts')
edge('src_lib_auth_checkouturl', 'ext_checkout', 'redirects_to', 'src/lib/auth.ts')
edge('ext_auth', 'ext_checkout', 'returnTo', 'src/lib/auth.ts')
edge('step_signup', 'ext_auth', 'leaves_to', FLOW)
edge('step_login', 'ext_auth', 'leaves_to', FLOW)
edge('step_offer', 'ext_checkout', 'buy_link', 'src/content/intents.ts', 'INFERRED')
edge('src_lib_analytics_track', 'ext_datalayer', 'pushes_to', 'src/lib/analytics.ts')
edge('src_lib_clarity', 'ext_clarity', 'loads', 'src/lib/clarity.ts')
edge('src_lib_storage_visitor', 'ext_storage', 'persists_in', 'src/lib/storage.ts')
edge('src_stage_stagecanvas', 'src_stage_controls_stagecontrols', 'reads_every_frame', 'src/stage/controls.ts')
edge('src_flow_useconversation_useconversation', 'src_stage_controls_stagecontrols', 'sets_targets_on', FLOW)

writeFileSync(GRAPH, JSON.stringify(graph, null, 1))
graphify('cluster-only', '.', '--no-label')

// ── Community names: matched by a member node, because community numbers change between runs ─────
const NAMES = [
  ['src_flow_useconversation', 'Conversation funnel'],
  ['src_flow_useconversation_step', 'Funnel steps & app hand-off'],
  ['src_content_dialogue_script', 'Pixo lines'],
  ['src_lib_intent_matchintent', 'Ask Pixo: intents'],
  ['src_stage_stagecanvas', '3D stage & Pixo character'],
  ['src_lib_landing_normalize', 'Live plans & models data'],
  ['src_ui_hero', 'Hero & conversation UI'],
  ['src_app', 'Page composition & stage loading'],
  ['src_sections_plans', 'Landing sections'],
  ['src_i18n_format', 'i18n, SEO & routes'],
  ['scripts_audit_responsive', 'QA scripts'],
  ['claude_perpix_landing_page', 'Project docs'],
  ['docs_backend_handoff', 'Backend hand-off doc'],
  ['docs_auth_test', 'Auth test doc'],
  ['scripts_test_intent', 'Intent tests'],
  ['line_intro', 'Voice: intro'],
  ['line_greetNew', 'Voice: greeting'],
  ['line_greetBack', 'Voice: welcome back'],
  ['line_computing', 'Voice: computing'],
  ['line_reveal', 'Voice: reveal'],
  ['line_nudge', 'Voice: nudge'],
]
const clustered = JSON.parse(read(GRAPH))
const community = new Map(clustered.nodes.map((n) => [n.id, n.community]))
const labelsFile = 'graphify-out/.graphify_labels.json'
const labels = existsSync(labelsFile) ? JSON.parse(read(labelsFile)) : {}
const named = new Set()
for (const [anchor, name] of NAMES) {
  const c = community.get(anchor)
  if (c === undefined || named.has(c)) continue
  labels[c] = name
  named.add(c)
}
// The rest take the name of their most connected member.
const degree = new Map()
for (const l of clustered.links ?? clustered.edges) for (const id of [l.source, l.target]) degree.set(id, (degree.get(id) ?? 0) + 1)
for (const c of new Set(community.values())) {
  if (named.has(c)) continue
  const hub = clustered.nodes.filter((n) => n.community === c).sort((a, b) => (degree.get(b.id) ?? 0) - (degree.get(a.id) ?? 0))[0]
  labels[c] = hub.label
}
writeFileSync(labelsFile, JSON.stringify(labels, null, 2))
graphify('cluster-only', '.', '--no-label')
graphify('export', 'html')
