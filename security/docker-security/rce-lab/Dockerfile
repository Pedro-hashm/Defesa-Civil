# Laboratorio isolado de OS command injection. Nao usar em producao.
FROM node:22-alpine

RUN apk add --no-cache docker-cli
WORKDIR /lab
COPY server.js ./server.js

# O processo roda como root dentro do container para que este laboratorio
# reproduza o cenario comum em que root consegue abrir o socket montado.
# Isto e um risco didatico adicional, nao uma necessidade do Docker em geral.
EXPOSE 8091
CMD ["node", "server.js"]
