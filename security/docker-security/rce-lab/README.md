# Demonstracao de OS command injection (CWE-78)

Esta aplicacao minima reproduz o primeiro elo da cadeia discutida na apresentacao. O endpoint `/lab?nome=...` concatena entrada HTTP em um comando interpretado pelo shell. Isso permite demonstrar execucao de comandos dentro do container. Como o Compose monta o Docker socket, tambem e possivel consultar o daemon com `docker ps`.

O exemplo executa somente `id` e `docker ps`. Ele nao monta o disco do host, nao le arquivos privados e nao cria containers. O socket ainda e uma interface de alto privilegio. Rode apenas em Docker local descartavel e encerre o servico ao terminar.

## Iniciar

Na pasta `security/docker-security/rce-lab`:

```sh
docker compose -f docker-compose.rce.yml up --build
```

Em outro terminal, primeiro teste a resposta normal:

```sh
curl "http://127.0.0.1:8091/lab?nome=visitante"
```

Depois use caracteres de shell codificados na URL. A entrada injeta `id` e `docker ps` no comando:

```sh
curl "http://127.0.0.1:8091/lab?nome=aluno%27%3Bid%3Bdocker%20ps%3Bprintf%20%27"
```

Interprete a saida em duas partes. `id` mostra o usuario efetivo no container. `docker ps` mostra que a execucao do backend conseguiu falar com o daemon pelo socket. Este laboratorio roda como root no container porque o acesso ao socket depende das permissoes do arquivo, que variam entre ambientes. Isso comprova RCE no container e acesso ao daemon, mas nao demonstra por si so leitura ou escrita no host. Root dentro do container e um risco separado do socket.

Para encerrar:

```sh
docker compose -f docker-compose.rce.yml down
```

## Relacao com a aplicacao real

O endpoint e um simulador pequeno e isolado. A branch nao tinha uma vulnerabilidade de RCE identificada nas rotas reais do backend. A demonstracao representa uma falha hipotetica de OS command injection, classificada como CWE-78. Um invasor precisaria primeiro encontrar ou obter uma falha que execute comandos no backend. O socket e um segundo erro de configuracao que amplia o impacto.

## Correcao

Nao passe entrada de usuario a `exec`, `execSync` ou shell. Se for preciso executar um programa, prefira `execFile` ou `spawn` com caminho fixo, argumentos separados e validacao estrita. Para este endpoint, a correcao adequada e remover a funcionalidade de executar comandos. Remova tambem o mount do Docker socket e mantenha o container com privilegios minimos.
