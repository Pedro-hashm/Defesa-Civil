# Defesa Civil — Segurança de Containers Docker

Este repositório contém uma aplicação acadêmica de treinamento de formulários da Defesa Civil e um laboratório de Segurança da Informação aplicado a Docker. O laboratório compara configurações vulneráveis e medidas de hardening, e demonstra como uma falha de execução de comandos na aplicação pode se combinar com acesso indevido ao Docker socket.

> **Escopo acadêmico.** Execute os laboratórios somente em Docker local e autorizado, com dados descartáveis. O diretório `security/docker-security/vulneravel/` contém configurações intencionalmente inseguras. Não use esses arquivos em produção.

## Laboratório de segurança

O elo de aplicação é simulado em `security/docker-security/rce-lab/`. O endpoint vulnerável concatena a entrada HTTP a um comando de shell, ilustrando **OS command injection (CWE-78)**. O Compose monta o Docker socket para mostrar que comandos executados pelo processo também conseguem consultar o daemon.

Essa falha é um cenário didático. Não foi identificada nas rotas reais do backend Defesa Civil. A demonstração do RCE usa `id` e `docker ps`. Ela não lê arquivos privados do host nem cria containers privilegiados.

### Executar a demonstração didática

Em um terminal, na raiz do repositório:

```sh
docker compose -f security/docker-security/rce-lab/docker-compose.rce.yml up --build
```

Em outro terminal, teste a resposta comum e depois a entrada que injeta comandos:

```sh
curl.exe "http://127.0.0.1:8091/lab?nome=visitante"
curl.exe "http://127.0.0.1:8091/lab?nome=aluno%27%3Bid%3Bdocker%20ps%3Bprintf%20%27"
```

`id` mostra o usuário efetivo dentro do container. `docker ps` mostra a consulta ao daemon via socket. Isso comprova execução de comandos no container e acesso ao daemon. A montagem do socket pode permitir operações muito mais poderosas, por isso não compartilhe o daemon com aplicações.

Encerre o laboratório ao terminar:

```sh
docker compose -f security/docker-security/rce-lab/docker-compose.rce.yml down
```

O passo a passo, explicação da saída e correções estão em [security/docker-security/rce-lab/README.md](security/docker-security/rce-lab/README.md).

### Achados e contramedidas estudados

| Configuração vulnerável | Risco | Medida aplicada ou proposta |
| --- | --- | --- |
| Entrada HTTP concatenada em comando de shell | Execução de comandos no contexto do backend | Remover a execução de comandos ou usar processo com executável e argumentos fixos, sem shell |
| Docker socket montado no container | Controle amplo do daemon Docker | Não montar o socket no backend |
| Container executado como root | Maior impacto dentro do container após comprometimento | Usar usuário não-root |
| `privileged` e capabilities extras | Redução do isolamento e privilégios excessivos | Remover `privileged` e aplicar `cap_drop: ALL` quando compatível |
| Segredos em Dockerfile ou Compose versionado | Exposição em repositório, imagem ou histórico | Injetar segredos em runtime e rotacionar valores que já foram expostos |
| Contexto de build sem `.dockerignore` | Inclusão acidental de `.env`, `.git` e arquivos sensíveis | Excluir arquivos privados do contexto de build |
| Imagens com tags flutuantes e pacotes desnecessários | Builds difíceis de reproduzir e maior superfície | Fixar versões, reduzir componentes e revarrer periodicamente |
| Porta de banco publicada em todas as interfaces | Acesso por outros dispositivos da rede | Limitar a publicação ao loopback ou manter o banco sem porta pública |

O material preserva os cenários `vulneravel/` e `seguro/`, os resultados salvos do Trivy e o relatório completo em [RELATORIO-SEGURANCA-DOCKER.md](RELATORIO-SEGURANCA-DOCKER.md). As contagens de vulnerabilidades correspondem às imagens e datas registradas nos arquivos de evidência e podem mudar em novas varreduras.

> A pasta `vulneravel/` inclui uma PoC histórica de acesso ao sistema de arquivos da VM Linux do Docker Desktop. Para a apresentação, use as evidências salvas e a demonstração restrita a `id` e `docker ps`. Não execute a PoC histórica em uma máquina compartilhada.

## Aplicação Defesa Civil

Sistema web acadêmico para apoiar o treinamento no preenchimento de formulários utilizados pela Defesa Civil. Os dados são de simulação e não geram registros oficiais.

### Funcionalidades

- Autenticação, sessões, permissões e recuperação de acesso
- Gestão de usuários e contas
- Publicação e edição de comunicados
- Simulador e validação de formulários, com histórico de tentativas

### Arquitetura e tecnologias

```text
Frontend Next.js / React / TypeScript
                 |
Backend Node.js / Express / TypeScript / Prisma
                 |
Banco PostgreSQL
```

O frontend usa TailwindCSS. Os testes usam Vitest. O banco de desenvolvimento é iniciado com Docker Compose.

### Pré-requisitos

- Git
- Node.js e npm
- Docker com Docker Compose

### Instalação da aplicação

Clone o repositório e inicie o banco:

```sh
git clone https://github.com/Pedro-hashm/Defesa-Civil.git
cd Defesa-Civil
docker compose up -d
```

Configure o backend com os valores locais apropriados, instale dependências, aplique migrations e inicie o servidor:

```sh
cd backend
npm install
npx prisma migrate dev
npm run dev
```

Em outro terminal, inicie o frontend:

```sh
cd frontend
npm install
npm run dev
```

Configure as variáveis de ambiente a partir de `.env.example`, usando credenciais locais fortes e descartáveis. Não reutilize os valores demonstrativos antigos que aparecem nos arquivos de laboratório ou em documentação histórica.

### Testes

No diretório do backend:

```sh
npm test
```

## Organização relevante

```text
backend/                         API e acesso a dados
frontend/                        Interface web
security/docker-security/
  rce-lab/                       Simulação isolada de CWE-78 e acesso ao daemon
  vulneravel/                    Cenário Docker intencionalmente inseguro
  seguro/                        Proposta de hardening para comparação
  scans/                         Evidências salvas do Trivy e do laboratório
RELATORIO-SEGURANCA-DOCKER.md    Relatório técnico do estudo
```

O conteúdo em `security/docker-security/` é voltado ao trabalho de Segurança da Informação. A aplicação Defesa Civil permanece um sistema acadêmico de treinamento.
