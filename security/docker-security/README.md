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
│   ├── Dockerfile.backend.vuln   ← root, segredos e base latest
│   ├── docker-compose.vuln.yml   ← docker.sock, privileged, cap_add
│   └── escape-poc.js             ← PoC segura de controle do daemon
├── seguro/                       ← o "depois" (correções)
│   ├── Dockerfile.backend        ← multi-stage, slim, non-root
│   ├── .dockerignore             ← impede vazar .env/.git
│   ├── .env.example              ← modelo para segredos descartaveis locais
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

No cenário vulnerável, a PoC executável fica montada como `/escape-poc.js`.
Ela lista containers e inicia um container Alpine descartavel com rede
desativada, sem mounts do host. A demonstracao mostra que o processo controla
o daemon pelo socket sem ler arquivos da maquina. O arquivo de evidencia
`scans/demo-escape.txt` registra uma execucao historica mais invasiva e nao
deve ser repetida ao vivo.

Para iniciar o cenario seguro, copie `seguro/.env.example` para
`seguro/.env`, substitua os valores por segredos descartaveis e use esse
arquivo como `--env-file`. O `.env` local e ignorado pelo Git.

O relatório completo (achados, resultados e correções) está em
[`../../RELATORIO-SEGURANCA-DOCKER.md`](../../RELATORIO-SEGURANCA-DOCKER.md).

## Como reproduzir

A PoC atual consulta o Docker daemon via socket e inicia apenas um container descartavel sem rede nem mounts do host.

```powershell
# Iniciar o cenario vulneravel
docker compose -f security/docker-security/vulneravel/docker-compose.vuln.yml up --build -d

# Baixar a imagem inofensiva usada pela PoC e executar o script dentro do backend
docker pull alpine:3.20
docker exec lab-vuln-backend node /escape-poc.js

# Encerrar o cenario
docker compose -f security/docker-security/vulneravel/docker-compose.vuln.yml down
```

Para comparar usuario root e nao-root nas imagens base:

```powershell
docker run --rm node:latest id
docker run --rm --user node node:22-slim id
```
