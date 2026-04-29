# Technical Architecture Design: Nexus Spatial

## Project: Nexus Spatial — AI Agent Command Center in spatial computing
An immersive 3D command center for orchestrating, monitoring, and interacting with AI agents using VisionOS + WebXR.

## System Overview
An 8-service architecture with clear ownership boundaries, designed for horizontal scaling and provider-agnostic AI integration.

```
+------------------------------------------------------------------+
|                     CLIENT TIER                                   |
|  VisionOS Native (Swift/RealityKit)  |  WebXR (React Three Fiber) |
+------------------------------------------------------------------+
                              |
+-----------------------------v------------------------------------+
|                      API GATEWAY (Kong / AWS API GW)              |
|  Rate limiting | JWT validation | WebSocket upgrade | TLS        |
+------------------------------------------------------------------+
                              |
+------------------------------------------------------------------+
|                      SERVICE TIER                                 |
|  Auth | Workspace | Workflow | Orchestration (Rust) |             |
|  Collaboration (Yjs CRDT) | Streaming (WS) | Plugin | Billing    |
+------------------------------------------------------------------+
                              |
+------------------------------------------------------------------+
|                      DATA TIER                                    |
|  PostgreSQL 16 | Redis 7 Cluster | S3 | ClickHouse | NATS        |
+------------------------------------------------------------------+
                              |
+------------------------------------------------------------------+
|                    AI PROVIDER TIER                                |
|  OpenAI | Anthropic | Google | Local Models | Custom Plugins      |
+------------------------------------------------------------------+
```

## Tech Stack Rationale

| Component | Technology | Rationale |
|-----------|------------|-----------|
| Orchestration Engine | **Rust** | Sub-ms scheduling, zero GC pauses, memory safety for agent sandboxing |
| API Services | TypeScript / NestJS | Developer velocity for CRUD-heavy services |
| VisionOS Client | Swift 6, SwiftUI, RealityKit | First-class spatial computing with Liquid Glass |
| WebXR Client | TypeScript, React Three Fiber | Production-grade WebXR with React component model |
| Message Broker | NATS JetStream | Lightweight, exactly-once delivery, simpler than Kafka |
| Collaboration | Yjs (CRDT) + WebRTC | Conflict-free concurrent 3D graph editing |
| Primary Database | PostgreSQL 16 | JSONB for flexible configs, Row-Level Security for tenant isolation |
| Cache Layer | Redis 7 Cluster | Session storage, pub/sub, leaderboards |
| Object Storage | S3 | Workflow assets, node templates, media files |
| Analytics | ClickHouse | Real-time execution metrics, usage analytics |
| Event Streaming | NATS | Low-latency internal service communication |

## Core Data Model

### 14 tables covering:

#### Identity & Access:
- **users**: id, email, password_hash, profile_data, created_at, updated_at
- **workspaces**: id, name, owner_id, settings, created_at, updated_at
- **team_memberships**: id, user_id, workspace_id, role, joined_at
- **api_keys**: id, user_id, name, key_hash, expires_at, last_used_at, scopes

#### Workflows:
- **workflows**: id, workspace_id, name, description, version, is_public, created_at, updated_at
- **workflow_versions**: id, workflow_id, definition_json, created_at, created_by
- **nodes**: id, workflow_version_id, type, position_3d, configuration, created_at, updated_at
- **edges**: id, workflow_version_id, source_node_id, target_node_id, label, created_at, updated_at

#### Executions:
- **executions**: id, workflow_version_id, triggered_by, status, started_at, completed_at, duration_ms
- **execution_steps**: id, execution_id, node_id, status, input_data, output_data, started_at, completed_at, duration_ms
- **step_output_chunks**: id, execution_step_id, chunk_index, data, created_at

#### Collaboration:
- **collaboration_sessions**: id, workflow_id, session_data, created_at, updated_at, expires_at
- **session_participants**: id, session_id, user_id, joined_at, left_at, last_activity_at

#### Credentials:
- **provider_credentials**: id, workspace_id, provider_name, credential_name, encrypted_value (AES-256-GCM), created_at, updated_at

#### Billing:
- **subscriptions**: id, workspace_id, plan_tier, status, current_period_start, current_period_end, canceled_at
- **usage_records**: id, workspace_id, metric_type, quantity, timestamp

#### Audit:
- **audit_log**: id, action_type, entity_type, entity_id, user_id, ip_address, user_agent, changes_json, created_at

### Node Type Registry (Built-in):

```javascript
Built-in Node Types:
  ai_agent          -- Calls an AI provider with a prompt
  prompt_template   -- Renders a template with variables
  conditional       -- Routes based on expression
  transform         -- Sandboxed code snippet (JS/Python)
  input / output    -- Workflow entry/exit points
  human_review      -- Pauses for human approval
  loop              -- Repeats subgraph
  parallel_split    -- Fans out to branches
  parallel_join     -- Waits for branches
  webhook_trigger   -- External HTTP trigger
  delay             -- Timed pause
```

## WebSocket Channels

Real-time streaming via WSS with:
- Per-channel sequence numbers for ordering
- Gap detection with replay requests
- Snapshot recovery when >1000 events behind
- Client-side throttling for lower-powered devices

Channel structure:
- `workflow:{workflowId}:execution:{executionId}` - Step-by-step execution updates
- `workspace:{workspaceId}:collaboration` - Real-time collaboration events
- `user:{userId}:notifications` - User-specific notifications and alerts
- `system:metrics` - Broadcast system metrics and health

## Security Architecture

| Layer | Mechanism |
|-------|-----------|
| User Auth | OAuth 2.0 (GitHub, Google, Apple) + email/password + optional TOTP MFA |
| API Keys | SHA-256 hashed, scoped, optional expiry |
| Service-to-Service | mTLS via service mesh (Istio/Linkerd) |
| WebSocket Auth | One-time tickets with 30-second expiry |
| Credential Storage | Envelope encryption (AES-256-GCM + AWS KMS) |
| Code Sandboxing | gVisor/Firecracker microVMs (no network, 256MB RAM, 30s CPU) |
| Tenant Isolation | PostgreSQL Row-Level Security + S3 IAM policies + NATS subject scoping |
| Input Validation | Strict schema validation (Zod/Joi) + sanitization |
| API Security | Rate limiting, CORS policies, security headers (Helmet) |
| Data Protection | Encryption at rest (AES-256), TLS 1.3 in transit |

## Scaling Targets

| Metric | Year 1 | Year 2 |
|--------|--------|--------|
| Concurrent agent executions | 5,000 | 50,000 |
| WebSocket connections | 10,000 | 100,000 |
| P95 API latency | < 150ms | < 100ms |
| P95 WS event latency | < 80ms | < 50ms |
| 99th percentile workflow execution time | < 5s | < 2s |
| Monthly active users | 10K | 100K |

## MVP Phases

### Phase 1: Foundation (Weeks 1-6)
- 2D web editor with basic node-based interface
- Sequential execution engine
- OpenAI + Anthropic adapters
- Basic user authentication and workspace management
- PostgreSQL + Redis foundation

### Phase 2: Spatial Experience (Weeks 7-12)
- WebXR 3D mode using React Three Fiber
- Basic hand tracking and gaze interaction
- Spatial panels for monitoring
- Parallel execution engine
- RBAC and basic collaboration

### Phase 3: Collaboration & Native (Weeks 13-20)
- Real-time multi-user collaboration (Yjs CRDT)
- VisionOS native app development
- Billing system implementation
- Advanced analytics and reporting
- SSO integration (SAML, OIDC)

### Phase 4: Enterprise & Scale (Weeks 21-30)
- Enterprise SSO (SAML, OIDC)
- Plugin SDK for custom node types
- SOC 2 Type II compliance preparation
- Advanced security features (audit logging, DLP)
- Scale hardening and performance optimization
- Global deployment readiness

## Key Architectural Decisions

### 1. Rust Orchestration Engine
Chosen for:
- Deterministic low-latency execution critical for agent coordination
- Memory safety prevents sandbox escapes
- Zero-cost abstractions enable high-performance transformations
- Excellent WebAssembly support for potential future browser execution

### 2. NATS over Kafka/RabbitMQ
Selected because:
- Lightweight protocol with minimal overhead
- Built-in jetstream for persistence when needed
- Simpler operational complexity than Kafka
- Subject-based addressing fits microservice communication well
- Exactly-once semantics available when required

### 3. PostgreSQL as Primary Data Store
Preferred over MongoDB/Cassandra because:
- Strong consistency guarantees for workflow state
- JSONB provides flexibility for evolving schemas
- Mature ecosystem and tooling
- Row-Level Security enables clean multi-tenancy
- Familiar to development team reducing risk

### 4. Microservices with Clear Boundaries
Each service owns:
- Auth: User identity, sessions, MFA, API keys
- Workspace: Workspace creation, settings, membership
- Workflow: Workflow/version/node/edge CRUD, validation
- Orchestration: Execution engine, scheduling, result aggregation
- Collaboration: Real-time sync, conflict resolution, presence
- Plugin: External node type registration, validation, sandboxing
- Billing: Subscription management, usage tracking, invoicing
- Streaming: WebSocket management, message broadcasting, throttling

### 5. Defense-in-Depth Security
Multiple layers protect against different threat vectors:
- Network: VPC segmentation, security groups, WAF
- Transport: Mutual TLS, certificate pinning, SNI validation
- Application: Input validation, output encoding, CSP headers
- Data: Encryption at rest/in transit, tokenization, key rotation
- Identity: OAuth 2.0, MFA, session management, account locking
- Monitoring: SIEM integration, anomaly detection, alerting

## Verification Checklist

### Data Engineering Excellence
- [ ] Schema designed for 100K+ entities with proper indexing
- [ ] ETL pipelines documented for data transformation needs
- [ ] Sub-20ms query performance targets established
- [ ] WebSocket streaming implementation with ordering guarantees
- [ ] Schema validation and backward compatibility procedures

### Scalable System Architecture
- [ ] Horizontal scaling strategy documented for each service
- [ ] Database schema optimized for target growth patterns
- [ ] Robust API architecture with versioning and documentation
- [ ] Event-driven system for loose coupling and resilience
- [ ] Security and monitoring included as default requirements

### System Reliability
- [ ] Error handling patterns with circuit breakers and graceful degradation
- [ ] Backup and disaster recovery procedures defined
- [ ] Monitoring and alerting system for proactive issue detection
- [ ] Auto-scaling policies configured for variable load patterns

### Performance & Security Optimization
- [ ] Caching strategy defined to reduce database load
- [ ] Authentication and authorization system with proper access controls
- [ ] Efficient data pipeline design for information processing
- [ ] Compliance verification against relevant security standards

This architecture provides a solid foundation for building Nexus Spatial as a scalable, secure, and spatially immersive AI agent orchestration platform.