export interface FlowNode {
  id: string;
  label: string;
  /** Screen-aligned layout in scene units: [right, down]. */
  at: [number, number];
}

export interface FlowLink {
  id: string;
  from: string;
  to: string;
}

export interface FlowStep {
  id: string;
  title: string;
  /** The explanation is anchored to the first active node. */
  activeNodes: string[];
  activeLinks: string[];
  explanation: string;
}

export interface FlowScenario {
  id: string;
  title: string;
  summary: string;
  limitations: string[];
  nodes: FlowNode[];
  links: FlowLink[];
  steps: FlowStep[];
}

export function validateFlowScenarios(scenarios: readonly FlowScenario[]): string[] {
  const errors: string[] = [];
  if (scenarios.length === 0) errors.push('There are no scenarios.');

  const uniqueIds = (items: readonly { id: string }[], kind: string, prefix: string) => {
    const ids = new Set<string>();
    for (const { id } of items) {
      if (!id.trim()) errors.push(`${prefix}empty ${kind} id`);
      if (ids.has(id)) errors.push(`${prefix}duplicate ${kind} id "${id}"`);
      ids.add(id);
    }
    return ids;
  };

  uniqueIds(scenarios, 'scenario', '');
  for (const scenario of scenarios) {
    const prefix = `${scenario.id}: `;
    const nodeIds = uniqueIds(scenario.nodes, 'node', prefix);
    const linkIds = uniqueIds(scenario.links, 'link', prefix);
    uniqueIds(scenario.steps, 'step', prefix);
    const requireRef = (ids: Set<string>, id: string, owner: string, kind: string) => {
      if (!ids.has(id)) errors.push(`${prefix}${owner} refers to missing ${kind} "${id}"`);
    };

    for (const link of scenario.links) {
      requireRef(nodeIds, link.from, `link "${link.id}"`, 'node');
      requireRef(nodeIds, link.to, `link "${link.id}"`, 'node');
    }
    if (scenario.steps.length === 0) errors.push(`${prefix}has no steps`);
    for (const step of scenario.steps) {
      const owner = `step "${step.id}"`;
      if (step.activeNodes.length === 0) errors.push(`${prefix}${owner} has no active node`);
      if (!step.explanation.trim()) errors.push(`${prefix}${owner} has no explanation`);
      step.activeNodes.forEach((id) => requireRef(nodeIds, id, owner, 'node'));
      step.activeLinks.forEach((id) => requireRef(linkIds, id, owner, 'link'));
    }
  }
  return errors;
}

export const FLOW_SCENARIOS: readonly FlowScenario[] = [
  {
    id: 'publish-subscribe',
    title: 'Publish / subscribe',
    summary: 'One published message reaches every current subscriber of a topic.',
    limitations: ['A simplified pattern. Delivery guarantees, ordering and retention differ between messaging systems.'],
    nodes: [
      { id: 'publisher', label: 'Publisher', at: [-3.6, 0] },
      { id: 'topic', label: 'Topic', at: [0, 0] },
      { id: 'sub-a', label: 'Subscriber A', at: [3.6, -2] },
      { id: 'sub-b', label: 'Subscriber B', at: [3.6, 2] },
    ],
    links: [
      { id: 'publish', from: 'publisher', to: 'topic' },
      { id: 'deliver-a', from: 'topic', to: 'sub-a' },
      { id: 'deliver-b', from: 'topic', to: 'sub-b' },
    ],
    steps: [
      { id: 'subscribe', title: 'Subscribers register', activeNodes: ['topic', 'sub-a', 'sub-b'], activeLinks: [], explanation: 'Subscribers A and B register their interest in a topic. The publisher does not need to know who they are.' },
      { id: 'publish', title: 'Publish a message', activeNodes: ['publisher', 'topic'], activeLinks: ['publish'], explanation: 'The publisher sends one message to the topic, not to any particular subscriber.' },
      { id: 'fan-out', title: 'Fan out', activeNodes: ['topic', 'sub-a', 'sub-b'], activeLinks: ['deliver-a', 'deliver-b'], explanation: 'Each current subscriber is sent its own copy of the message.' },
    ],
  },
  {
    id: 'work-queue',
    title: 'Work queue',
    summary: 'Competing workers share jobs; each delivery goes to one worker.',
    limitations: ['Shows acknowledge-after-processing. Real queues differ in retries, ordering and duplicate delivery.'],
    nodes: [
      { id: 'producer', label: 'Producer', at: [-3.6, 0] },
      { id: 'queue', label: 'Queue', at: [0, 0] },
      { id: 'worker-a', label: 'Worker A', at: [3.6, -2] },
      { id: 'worker-b', label: 'Worker B', at: [3.6, 2] },
    ],
    links: [
      { id: 'enqueue', from: 'producer', to: 'queue' },
      { id: 'deliver-a', from: 'queue', to: 'worker-a' },
      { id: 'deliver-b', from: 'queue', to: 'worker-b' },
      { id: 'ack-a', from: 'worker-a', to: 'queue' },
    ],
    steps: [
      { id: 'enqueue', title: 'Add jobs', activeNodes: ['queue', 'producer'], activeLinks: ['enqueue'], explanation: 'The producer adds jobs to the queue. They wait there until a worker can take them.' },
      { id: 'first', title: 'Deliver to one worker', activeNodes: ['worker-a', 'queue'], activeLinks: ['deliver-a'], explanation: 'The first job goes to Worker A only. Worker B does not receive a copy of this delivery.' },
      { id: 'second', title: 'Share the load', activeNodes: ['worker-b', 'queue'], activeLinks: ['deliver-b'], explanation: 'While A is busy, the next job can go to Worker B.' },
      { id: 'ack', title: 'Acknowledge', activeNodes: ['worker-a', 'queue'], activeLinks: ['ack-a'], explanation: 'After finishing, A acknowledges the job and the queue removes it. Without an acknowledgement, the job can be delivered again, so processing should tolerate repeats.' },
    ],
  },
  {
    id: 'database-replication',
    title: 'Database replication',
    summary: 'Asynchronous primary-replica replication of one write.',
    limitations: ['One asynchronous primary-replica arrangement only. Synchronous, multi-primary and failover behaviour are not shown.'],
    nodes: [
      { id: 'client', label: 'Client', at: [-3.6, 0] },
      { id: 'primary', label: 'Primary', at: [0, 0] },
      { id: 'replica-a', label: 'Replica A', at: [3.6, -2] },
      { id: 'replica-b', label: 'Replica B', at: [3.6, 2] },
    ],
    links: [
      { id: 'write', from: 'client', to: 'primary' },
      { id: 'confirm', from: 'primary', to: 'client' },
      { id: 'replicate-a', from: 'primary', to: 'replica-a' },
      { id: 'replicate-b', from: 'primary', to: 'replica-b' },
    ],
    steps: [
      { id: 'write', title: 'Write to the primary', activeNodes: ['primary', 'client'], activeLinks: ['write'], explanation: 'The client sends a write to the primary, which records the change in its replication log.' },
      { id: 'confirm', title: 'Confirm the write', activeNodes: ['client', 'primary'], activeLinks: ['confirm'], explanation: 'In asynchronous replication, the primary can confirm the write before the replicas have it.' },
      { id: 'replicate', title: 'Send changes to replicas', activeNodes: ['primary', 'replica-a', 'replica-b'], activeLinks: ['replicate-a', 'replicate-b'], explanation: 'The primary sends the logged change to each replica, which applies it. Replicas may finish at different times.' },
      { id: 'lag', title: 'Replication lag', activeNodes: ['replica-b'], activeLinks: [], explanation: 'A read from a replica that has not yet applied the change returns older data.' },
    ],
  },
  {
    id: 'unique-id-generation',
    title: 'Unique ID generation',
    summary: 'Two generators build IDs from a timestamp, a machine ID and a sequence number without coordinating on each request.',
    limitations: [
      'One Snowflake-style design. Random or time-ordered UUIDs and database sequences make different trade-offs.',
      'Uniqueness relies on no two running generators sharing a machine ID, and on a generator never reusing a timestamp and sequence pair, including after a restart.',
      'Clocks on different machines disagree, so IDs are only roughly time-ordered and do not prove which event happened first.',
      'The bit width of each part limits the number of machines, the IDs per time unit and the years the timestamp can cover.',
    ],
    nodes: [
      { id: 'registry', label: 'Machine ID registry', at: [-3.6, -2] },
      { id: 'clock', label: 'Clock on machine A', at: [3.6, -2] },
      { id: 'generator-a', label: 'Generator A', at: [0, -2] },
      { id: 'service', label: 'Calling service', at: [-3.6, 2] },
      { id: 'generator-b', label: 'Generator B', at: [3.6, 2] },
    ],
    links: [
      { id: 'assign-a', from: 'registry', to: 'generator-a' },
      { id: 'assign-b', from: 'registry', to: 'generator-b' },
      { id: 'time', from: 'clock', to: 'generator-a' },
      { id: 'request', from: 'service', to: 'generator-a' },
      { id: 'respond', from: 'generator-a', to: 'service' },
    ],
    steps: [
      { id: 'assign', title: 'Assign machine IDs', activeNodes: ['registry', 'generator-a', 'generator-b'], activeLinks: ['assign-a', 'assign-b'], explanation: 'Before issuing IDs, each generator gets a machine ID that no other running generator holds. Configuration or a coordination service can assign it.' },
      { id: 'request', title: 'Request and read the time', activeNodes: ['generator-a', 'service', 'clock'], activeLinks: ['request', 'time'], explanation: 'A service asks Generator A for an ID. The generator reads the current time from the clock on its own machine.' },
      { id: 'compose', title: 'Combine the parts', activeNodes: ['generator-a'], activeLinks: [], explanation: 'The ID joins timestamp, machine ID and sequence. The sequence separates IDs made in the same time unit. If it runs out, the generator waits for the next unit.' },
      { id: 'respond', title: 'Return the ID', activeNodes: ['service', 'generator-a'], activeLinks: ['respond'], explanation: 'With the timestamp in the highest bits, later timestamps give larger numbers. Generator B can work independently because its machine ID differs.' },
      { id: 'clock-back', title: 'Clock moves backwards', activeNodes: ['clock', 'generator-a'], activeLinks: ['time'], explanation: 'A clock correction can repeat an earlier time and risk duplicate IDs. This design detects a time older than the last one used, then waits or rejects requests.' },
    ],
  },
  {
    id: 'database-sharding',
    title: 'Database sharding',
    summary: 'Rows are split across independent shards, and a router uses a shard key to find the right one.',
    limitations: [
      'Shows a lookup-based router. Hash or range rules, and routing inside the client or database, are alternatives.',
      'Replication of each shard, cross-shard transactions and the steps for moving data are not shown.',
      'Sharding does not by itself balance load; the result depends on the shard key and access pattern.',
    ],
    nodes: [
      { id: 'app', label: 'Application', at: [-3.6, -2] },
      { id: 'map', label: 'Shard map', at: [-3.6, 2] },
      { id: 'router', label: 'Router', at: [0, 0] },
      { id: 'shard-a', label: 'Shard A', at: [3.6, -2] },
      { id: 'shard-b', label: 'Shard B', at: [3.6, 2] },
    ],
    links: [
      { id: 'query', from: 'app', to: 'router' },
      { id: 'lookup', from: 'map', to: 'router' },
      { id: 'to-a', from: 'router', to: 'shard-a' },
      { id: 'to-b', from: 'router', to: 'shard-b' },
    ],
    steps: [
      { id: 'key', title: 'Send a keyed request', activeNodes: ['app', 'router'], activeLinks: ['query'], explanation: 'The application sends a write that includes the shard key, for example a customer ID. Each shard holds only part of the rows.' },
      { id: 'lookup', title: 'Find the owner', activeNodes: ['router', 'map'], activeLinks: ['lookup'], explanation: 'The router uses the shard map to find which shard owns that key. Routers often cache the map, so they must notice when it changes.' },
      { id: 'single', title: 'Use one shard', activeNodes: ['shard-a', 'router'], activeLinks: ['to-a'], explanation: 'In this example the key belongs to Shard A, so only A handles the write. Later requests for the same key go there until the key is moved.' },
      { id: 'scatter', title: 'Query without the key', activeNodes: ['router', 'shard-a', 'shard-b'], activeLinks: ['to-a', 'to-b'], explanation: 'A query that cannot be narrowed by the shard key may have to ask every shard and merge the results. A slow shard can delay the whole answer.' },
      { id: 'hot', title: 'Hot shards and moves', activeNodes: ['shard-b', 'map'], activeLinks: [], explanation: 'A poor or very popular key can overload one shard. Rebalancing means moving data and updating the map while handling requests that arrive during the move.' },
    ],
  },
  {
    id: 'media-upload',
    title: 'File and media upload',
    summary: 'A client uploads straight to object storage with a pre-signed URL, then a worker prepares the file for delivery through a CDN.',
    limitations: [
      'A single-request upload. Multipart or resumable uploads, retries and abandoned-file cleanup are not shown.',
      'The upload event is drawn as a direct link; real systems often pass it through a queue, and it may arrive more than once.',
      'Processing status, download authorization and CDN cache invalidation are not shown.',
    ],
    nodes: [
      { id: 'client', label: 'Client', at: [-3.6, -2] },
      { id: 'api', label: 'API', at: [-3.6, 2] },
      { id: 'storage', label: 'Object storage', at: [0, 0] },
      { id: 'worker', label: 'Processing worker', at: [3.6, 2] },
      { id: 'cdn', label: 'CDN', at: [3.6, -2] },
    ],
    links: [
      { id: 'ask', from: 'client', to: 'api' },
      { id: 'signed', from: 'api', to: 'client' },
      { id: 'upload', from: 'client', to: 'storage' },
      { id: 'event', from: 'storage', to: 'worker' },
      { id: 'output', from: 'worker', to: 'storage' },
      { id: 'origin', from: 'storage', to: 'cdn' },
      { id: 'deliver', from: 'cdn', to: 'client' },
    ],
    steps: [
      { id: 'ask', title: 'Ask to upload', activeNodes: ['api', 'client'], activeLinks: ['ask'], explanation: 'The client tells the API what it wants to upload. The API checks who is asking and whether this upload is allowed.' },
      { id: 'sign', title: 'Return a pre-signed URL', activeNodes: ['client', 'api'], activeLinks: ['signed'], explanation: 'The API returns a short-lived URL signed for one upload operation and object name. Anyone holding it can use it until it expires, so it must be protected.' },
      { id: 'upload', title: 'Upload directly', activeNodes: ['storage', 'client'], activeLinks: ['upload'], explanation: 'The client sends the file bytes to object storage, so they do not pass through the API.' },
      { id: 'process', title: 'Check and process', activeNodes: ['worker', 'storage'], activeLinks: ['event', 'output'], explanation: 'An event starts a worker. It treats the file as untrusted, checks its real type and size, makes derived versions such as thumbnails, and stores them. Only approved output should be published.' },
      { id: 'deliver', title: 'Deliver through the CDN', activeNodes: ['cdn', 'storage', 'client'], activeLinks: ['origin', 'deliver'], explanation: 'When a viewer, here the same client, requests a published file, the CDN serves a cached copy. If it has none, it fetches the file from storage first.' },
    ],
  },
  {
    id: 'observability',
    title: 'Observability pipeline',
    summary: 'Services emit logs, metrics and traces to a collector, which sends them to stores used by dashboards and alerts.',
    limitations: [
      'One collector-based arrangement. Some systems send directly to a backend or scrape metrics from services.',
      'The single store node stands for what may be separate log, metric and trace stores.',
      'Telemetry can be delayed, sampled or dropped, so missing data does not prove that nothing happened.',
      'Collector redundancy, retention, cost and access control are not shown.',
    ],
    nodes: [
      { id: 'service-a', label: 'Service A', at: [-3.6, -2] },
      { id: 'service-b', label: 'Service B', at: [-3.6, 2] },
      { id: 'collector', label: 'Collector', at: [0, 0] },
      { id: 'stores', label: 'Telemetry stores', at: [3.6, -2] },
      { id: 'dashboard', label: 'Dashboards and alerts', at: [3.6, 2] },
    ],
    links: [
      { id: 'call', from: 'service-a', to: 'service-b' },
      { id: 'emit-a', from: 'service-a', to: 'collector' },
      { id: 'emit-b', from: 'service-b', to: 'collector' },
      { id: 'export', from: 'collector', to: 'stores' },
      { id: 'read', from: 'stores', to: 'dashboard' },
    ],
    steps: [
      { id: 'context', title: 'Carry trace context', activeNodes: ['service-a', 'service-b'], activeLinks: ['call'], explanation: 'Service A calls Service B and passes a trace ID with its parent span ID. This lets the work in both services be joined into one trace.' },
      { id: 'emit', title: 'Emit signals', activeNodes: ['collector', 'service-a', 'service-b'], activeLinks: ['emit-a', 'emit-b'], explanation: 'Instrumented services send logs (event records), metrics (numeric measurements) and trace spans (timed operations). Secrets and personal data should be kept out.' },
      { id: 'collect', title: 'Process and export', activeNodes: ['collector', 'stores'], activeLinks: ['export'], explanation: 'The collector can batch, filter or sample data before exporting it to storage. Discarded data cannot be queried later.' },
      { id: 'query', title: 'Query and visualize', activeNodes: ['dashboard', 'stores'], activeLinks: ['read'], explanation: 'Dashboards query the stored data. Shared identifiers, such as a trace ID in a log record, help move between related signals.' },
      { id: 'alert', title: 'Raise an alert', activeNodes: ['dashboard'], activeLinks: [], explanation: 'An alert rule notifies people when its condition is met, such as a high error rate for several minutes. Missing data needs its own rule, and an alert alone does not give the cause.' },
    ],
  },
  {
    // Facts come from the hydraulic_pump catalog entry and the hydraulic-pump-flow-path lesson.
    id: 'hydraulic-pump-flow',
    title: 'Hydraulic pump flow path',
    summary: 'Concept path from inlet to outlet, with mechanical energy supplied by the shaft.',
    limitations: [
      'A concept diagram. It does not define internal clearances or authoritative flow passages.',
      'No CFD or real pump-performance curve is included.',
      'The drive-shaft link shows mechanical input, not fluid flow.',
    ],
    nodes: [
      { id: 'inlet', label: 'Inlet', at: [-3.6, 0.8] },
      { id: 'element', label: 'Pumping element', at: [0, 0.8] },
      { id: 'outlet', label: 'Outlet', at: [3.6, 0.8] },
      { id: 'shaft', label: 'Drive shaft', at: [0, -2] },
    ],
    links: [
      { id: 'drive', from: 'shaft', to: 'element' },
      { id: 'suction', from: 'inlet', to: 'element' },
      { id: 'delivery', from: 'element', to: 'outlet' },
    ],
    steps: [
      { id: 'drive', title: 'Mechanical drive', activeNodes: ['shaft', 'element'], activeLinks: ['drive'], explanation: 'Shaft rotation moves an internal pumping element. In this way the pump supplies mechanical energy to the fluid.' },
      { id: 'inlet', title: 'Draw fluid in', activeNodes: ['inlet', 'element'], activeLinks: ['suction'], explanation: 'The moving pumping element draws hydraulic fluid through the inlet.' },
      { id: 'outlet', title: 'Deliver at the outlet', activeNodes: ['outlet', 'element'], activeLinks: ['delivery'], explanation: 'The pump delivers pressurized fluid through the outlet.' },
      { id: 'limits', title: 'What is missing', activeNodes: ['element'], activeLinks: [], explanation: 'A complete analysis also needs flow rate, pressure conditions, fluid properties, losses and the particular pump design. This diagram calculates none of them.' },
    ],
  },
];
