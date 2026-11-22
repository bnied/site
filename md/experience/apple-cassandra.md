# Apple // ASE Cassandra

**Site Reliability Engineer, 2021 - Present**

- Owned the group's Slackbot, growing it from a skunkworks project into the team's primary ChatOps platform for operating Cassandra fleets: peer-approved cluster operations, change-freeze enforcement, on-call paging, cluster visualizations, and a full web UI, with ~300 projects and fixes to date
- Drove remediation of a comprehensive automated security review of that platform, moved it to single sign-on, and kept it current from Java 11 through 25 with test-coverage gates on every change
- Designed & built self-healing Kubernetes automation in Go that replaces failed database pods and moves them off unhealthy nodes on its own, paced so a cluster never loses replicas all at once
- Frontline production support across customer clusters: incident response through post-incident reviews, latency investigations, credential lifecycle, and data recovery; wrote the runbooks for the team's major alerts
- Diagnosed platform-level Kubernetes issues affecting stateful workloads on shared clusters: CNI/IPAM bugs, storage-provisioner gaps, and stateful-controller reliability
- Planned & ran fleet-wide changes across dozens of production clusters: replication changes, Cassandra upgrades, and safer default settings
- Headed the project to migrate the entire fleet to a new monitoring solution with better dashboarding, flexible querying, and alerting; later evaluated a second metrics-platform move, and automated the monthly SLO reporting
- Designed self-service restores so customer teams can recover their own data from backups without waiting on an SRE
- Ran proof-of-concept and QA cycles for the team's Kubernetes-hosted Cassandra offering, and helped design its Kubernetes-native control plane
- Built the team-wide documentation site end to end and SRE courses on Kubernetes, observability, and SLOs; ran a monthly SRE knowledge forum, presented at org all-hands meetings, and mentored and onboarded new team members
