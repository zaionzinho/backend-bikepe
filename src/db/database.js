// src/db/database.js
//
// Responsavel por abrir a conexao com o banco SQLite e garantir que a
// tabela usada pela aplicacao exista.
//
// Usamos o modulo nativo "node:sqlite" (disponivel a partir do Node.js
// 22.5+), que e embutido no proprio Node e nao exige compilacao nativa
// nem instalacao de pacotes externos (como better-sqlite3 ou sqlite3
// exigiriam). Isso simplifica bastante a configuracao do projeto: basta
// ter o Node instalado, sem dependencia de compiladores C/C++ na maquina.

const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');

const dbPath = path.join(__dirname, '..', '..', 'database.sqlite');

const db = new DatabaseSync(dbPath);

// Cria a tabela "checkins" caso ela ainda nao exista.
// Cada linha representa: "o usuario estava nesta localizacao e
// consultou/usou esta estacao de bike do Dados Recife".
db.exec(`
  CREATE TABLE IF NOT EXISTS checkins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    estacao_id TEXT NOT NULL,
    estacao_nome TEXT NOT NULL,
    estacao_endereco TEXT,
    estacao_latitude REAL,
    estacao_longitude REAL,
    usuario_latitude REAL NOT NULL,
    usuario_longitude REAL NOT NULL,
    distancia_metros REAL,
    criado_em TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

module.exports = db;
