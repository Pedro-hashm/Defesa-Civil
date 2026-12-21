// Aplicacao minima e intencionalmente vulneravel para demonstrar CWE-78.
// O endpoint existe somente neste laboratorio. Nunca copie para producao.
const http = require('node:http');
const { exec } = require('node:child_process');

const server = http.createServer((request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname !== '/lab') {
    response.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('Laboratorio OS command injection. Use /lab?nome=visitante\n');
    return;
  }

  const nome = url.searchParams.get('nome') || 'visitante';
  // VULNERAVEL: dado HTTP e concatenado em uma string interpretada pelo shell.
  // Metacaracteres como ; permitem encadear comandos dentro do container.
  exec(`printf 'Ola, ${nome}\\n'`, { timeout: 5000 }, (error, stdout, stderr) => {
    response.writeHead(error ? 400 : 200, { 'content-type': 'text/plain; charset=utf-8' });
    response.end(`${stdout}${stderr}${error ? `\nFalha: ${error.message}` : ''}`);
  });
});

server.listen(8091, '0.0.0.0', () => console.log('RCE lab listening on 8091'));
