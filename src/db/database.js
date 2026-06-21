// src/db/database.js
//
// Responsavel por persistir os dados da aplicacao em um arquivo JSON
// local (db.json), funcionando como um banco de dados simples baseado
// em arquivo.
//
// Por que um arquivo JSON em vez de SQLite?
// A primeira versao deste projeto usava o modulo nativo "node:sqlite",
// disponivel apenas a partir do Node.js 22.5+. Para garantir que o
// projeto rode em qualquer maquina com Node 18+ (sem exigir upgrade
// de versao nem compilacao de modulos nativos como better-sqlite3),
// optamos por um armazenamento em arquivo JSON, lido e escrito de
// forma sincrona com o modulo nativo "node:fs". Para o volume de dados
// de um projeto academico, isso e suficiente e mantem a aplicacao
// 100% portavel.

const fs = require('node:fs');
const path = require('node:path');

const dbPath = path.join(__dirname, '..', '..', 'database.json');

// Garante que o arquivo de banco exista antes de qualquer operacao.
// Se ainda nao existir, cria com a estrutura inicial vazia.
function garantirArquivo() {
  if (!fs.existsSync(dbPath)) {
    const estruturaInicial = {
      checkins: [],
      proximoId: 1,
    };
    fs.writeFileSync(dbPath, JSON.stringify(estruturaInicial, null, 2), 'utf-8');
  }
}

// Le todo o conteudo do banco e retorna como objeto JavaScript.
function lerBanco() {
  garantirArquivo();
  const conteudo = fs.readFileSync(dbPath, 'utf-8');
  return JSON.parse(conteudo);
}

// Escreve o objeto JavaScript inteiro de volta no arquivo do banco.
function salvarBanco(dados) {
  fs.writeFileSync(dbPath, JSON.stringify(dados, null, 2), 'utf-8');
}

/**
 * Insere um novo check-in no banco e retorna o registro ja criado
 * (com id e data de criacao preenchidos).
 */
function inserirCheckin(checkin) {
  const banco = lerBanco();

  const novoCheckin = {
    id: banco.proximoId,
    ...checkin,
    criado_em: new Date().toISOString(),
  };

  banco.checkins.push(novoCheckin);
  banco.proximoId += 1;

  salvarBanco(banco);

  return novoCheckin;
}

/**
 * Retorna todos os check-ins salvos, do mais recente para o mais antigo.
 */
function listarCheckins() {
  const banco = lerBanco();
  return [...banco.checkins].sort(
    (a, b) => new Date(b.criado_em) - new Date(a.criado_em)
  );
}

/**
 * Busca um unico check-in pelo id. Retorna undefined se nao encontrar.
 */
function buscarCheckinPorId(id) {
  const banco = lerBanco();
  return banco.checkins.find((c) => c.id === Number(id));
}

module.exports = {
  inserirCheckin,
  listarCheckins,
  buscarCheckinPorId,
};