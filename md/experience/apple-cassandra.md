# Apple // ASE Cassandra

**Site Reliability Engineer — 2021 - Present**

- Owned the group's Slackbot, growing it from a skunkworks project into the team's primary ChatOps platform: nodetool/JMX runs with four-eyes approval and change-freeze gating, PagerDuty paging, token-ring and disk-usage visualizations, and a full web UI rewrite — ~300 projects and fixes to date
- Carried that platform through JDK 11 -> 21 -> 25 and Gradle 8 -> 9 upgrades, AWS SDK v1 -> v2, and SonarQube and coverage gates on PR builds
- Designed & built self-healing Go controllers: a dead-pod detector (crash loops, stuck Pending/Init, terminated containers) and a bad-node detector that taints and evacuates database pods — merged into one artifact with throttled, serialized, skew-paced replacements, RBAC checks, and full test suites
- Built kubectl plugin features (bad-node subcommand, PKCS12 cert support, environment auto-detection) and shared Go libraries used by both the CLI and the controllers
- Frontline production support across customer clusters: read/write timeout, CAS/Paxos, unavailable, and tombstone incidents, through to post-incident reviews; authored a runbook for every major alert class the fleets page on
- Planned & executed replication-factor schema changes and recurring schema repairs across dozens of production clusters over multiple quarters; added upgrade-workflow steps migrating fleets to Paxos v2 and Paxos repair
- Tuned fleet-wide defaults: repair session memory, concurrent Merkle tree requests, tombstone thresholds, safe disk_failure_policy, and force-compaction workflows with configurable token ranges and L0 size gates before proceeding
- Headed the fleet migration to the team's new monitoring platform — better dashboarding, flexible querying, alerting — including a dual-publishing PoC for the metrics migration; automated and reported monthly SLO metrics for the production fleets
- Designed self-service single-key restore over a dedicated mTLS port: read-only snapshot discovery and a restore budget so customer requests can't starve operator restores
- Drove remediation of a comprehensive automated security review of the automation platform, and led ChatOps hardening: OIDC migration, CSRF and approval-bypass fixes, credential redaction, and LDAP lookups resilient to directory outages
- Ran proof-of-concept and QA cycles for the team's Kubernetes-hosted Cassandra offering; evaluated operator frameworks and helped design a Kubernetes-native database operator and control plane
- Extended the bespoke Cassandra cqlsh tool: new container runtimes with fallback, IPv4/IPv6 flags, automatic bridge and bastion discovery, cloud environment aliases, clearer errors
- Contributed internal SRE skills and tooling for AI-assisted operations
