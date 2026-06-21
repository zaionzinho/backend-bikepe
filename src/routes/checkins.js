// src/routes/checkins.js
//
// Rotas responsaveis por persistir e consultar o relacionamento entre a
// localizacao do usuario (capturada via geolocalizacao no app) e a
// estacao de bike (dado vindo da API do Dados Recife) que o usuario
// selecionou no aplicativo.
//
// Rotas disponiveis:
//   POST /checkins      -> cria um novo registro de "check-in"
//   GET  /checkins       -> lista todos os check-ins (mais recentes primeiro)
//   GET  /checkins/:id   -> busca um check-in especifico pelo id

const express = require('express');
const db = require('../db/database');

const router = express.Router();

// Funcao auxiliar: calcula a distancia (em metros) entre duas coordenadas
// usando a formula de Haversine. Usamos isso para guardar o quao longe
// o usuario estava da estacao no momento do check-in.
function calcularDistanciaMetros(lat1, lon1, lat2, lon2) {
  const R = 6371000; // raio da Terra em metros
  const toRad = (graus) => (graus * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/**
 * POST /checkins
 * Cria um novo registro relacionando a localizacao atual do usuario
 * com uma estacao de bike consultada na API do Dados Recife.
 *
 * Body esperado (JSON):
 * {
 *   "estacaoId": "string",
 *   "estacaoNome": "string",
 *   "estacaoEndereco": "string (opcional)",
 *   "estacaoLatitude": number,
 *   "estacaoLongitude": number,
 *   "usuarioLatitude": number,
 *   "usuarioLongitude": number
 * }
 */
router.post('/checkins', (req, res) => {
  const {
    estacaoId,
    estacaoNome,
    estacaoEndereco,
    estacaoLatitude,
    estacaoLongitude,
    usuarioLatitude,
    usuarioLongitude,
  } = req.body;

  // Validacao basica dos campos obrigatorios
  if (
    !estacaoId ||
    !estacaoNome ||
    usuarioLatitude === undefined ||
    usuarioLongitude === undefined
  ) {
    return res.status(400).json({
      erro:
        'Campos obrigatorios ausentes. Envie estacaoId, estacaoNome, usuarioLatitude e usuarioLongitude.',
    });
  }

  let distanciaMetros = null;
  if (estacaoLatitude !== undefined && estacaoLongitude !== undefined) {
    distanciaMetros = calcularDistanciaMetros(
      usuarioLatitude,
      usuarioLongitude,
      estacaoLatitude,
      estacaoLongitude
    );
  }

  const stmt = db.prepare(`
    INSERT INTO checkins (
      estacao_id, estacao_nome, estacao_endereco,
      estacao_latitude, estacao_longitude,
      usuario_latitude, usuario_longitude,
      distancia_metros
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const resultado = stmt.run(
    estacaoId,
    estacaoNome,
    estacaoEndereco ?? null,
    estacaoLatitude ?? null,
    estacaoLongitude ?? null,
    usuarioLatitude,
    usuarioLongitude,
    distanciaMetros
  );

  // node:sqlite expoe o id da linha inserida em "lastInsertRowid"
  const checkinCriado = db
    .prepare('SELECT * FROM checkins WHERE id = ?')
    .get(resultado.lastInsertRowid);

  return res.status(201).json(checkinCriado);
});

/**
 * GET /checkins
 * Retorna todos os check-ins salvos, do mais recente para o mais antigo.
 */
router.get('/checkins', (_req, res) => {
  const checkins = db
    .prepare('SELECT * FROM checkins ORDER BY criado_em DESC')
    .all();

  return res.json(checkins);
});

/**
 * GET /checkins/:id
 * Retorna um unico check-in pelo id. Util para testes e depuracao.
 */
router.get('/checkins/:id', (req, res) => {
  const checkin = db
    .prepare('SELECT * FROM checkins WHERE id = ?')
    .get(req.params.id);

  if (!checkin) {
    return res.status(404).json({ erro: 'Check-in nao encontrado.' });
  }

  return res.json(checkin);
});

module.exports = router;
