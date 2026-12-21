# Laboratório — Segurança de Containers Docker

Material do item **13 – Segurança de Containers Docker** do trabalho de
Segurança da Informação, aplicado ao projeto **Defesa Civil** (backend
Node/Express/Prisma + Postgres).

> ⚠️ A pasta `vulneravel/` é **intencionalmente insegura**. Serve só de
> alvo de estudo em máquina local. **Nunca** suba em produção.

## Estrutura

```
security/docker-security/
├── README.md                     ← este arquivo
├── vulneravel/                   ← o "antes" (lab de ataque)
│   ├── Dockerfile.backend.vuln   ← root, segredos, base latest
│   ├── docker-compose.vuln.yml   ← docker.sock, privileged, cap_add
│   └── escape-poc.sh             ← prova de fuga de container
├── seguro/                       ← o "depois" (correções)
│   ├── Dockerfile.backend        ← multi-stage, slim, non-root
│   ├── .dockerignore             ← impede vazar .env/.git
│   └── docker-compose.secure.yml ← sem sock, cap_drop, read-only
├── rce-lab/                      ← OS command injection + acesso demonstrativo ao daemon
└── scans/                        ← saídas reais do Trivy + PoC de fuga
    ├── trivy-postgres15.txt
    ├── trivy-postgres_15-alpine.txt
    ├── trivy-node_latest.txt
    ├── trivy-node_22-slim.txt
    └── demo-escape.txt
```

Para demonstrar o elo de aplicação que pode anteceder o abuso do socket,
use o laboratório isolado [`rce-lab/README.md`](rce-lab/README.md). Ele simula
OS command injection (CWE-78) e limita a demonstração a `id` e `docker ps`.
Essa vulnerabilidade hipotética não foi encontrada nas rotas reais da API.

O relatório completo (achados, resultados e correções) está em
[`../../RELATORIO-SEGURANCA-DOCKER.md`](../../RELATORIO-SEGURANCA-DOCKER.md).

## Como reproduzir

Pré-requisitos: Docker em execução.

```bash
# 1) Escanear a imagem real do projeto (Trivy roda em container)
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock \
  aquasec/trivy:latest image --severity CRITICAL,HIGH postgres:15

# 2) Provar "container como root" vs. não-root
docker run --rm node:latest id          # uid=0 (root)  -> vulnerável
docker run --rm --user node node:22-slim id   # uid=1000 -> corrigido

# 3) Demonstrar a FUGA via docker.sock (em laboratório)
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock docker:cli \
  sh -c 'docker run --rm -v /:/host alpine cat /host/etc/shadow'
```
