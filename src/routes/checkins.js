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
const { inserirCheckin, listarCheckins, buscarCheckinPorId } = require('../db/database');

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

  const checkinCriado = inserirCheckin({
    estacao_id: estacaoId,
    estacao_nome: estacaoNome,
    estacao_endereco: estacaoEndereco ?? null,
    estacao_latitude: estacaoLatitude ?? null,
    estacao_longitude: estacaoLongitude ?? null,
    usuario_latitude: usuarioLatitude,
    usuario_longitude: usuarioLongitude,
    distancia_metros: distanciaMetros,
  });

  return res.status(201).json(checkinCriado);
});

/**
 * GET /checkins
 * Retorna todos os check-ins salvos, do mais recente para o mais antigo.
 */
router.get('/checkins', (_req, res) => {
  return res.json(listarCheckins());
});

/**
 * GET /checkins/:id
 * Retorna um unico check-in pelo id. Util para testes e depuracao.
 */
router.get('/checkins/:id', (req, res) => {
  const checkin = buscarCheckinPorId(req.params.id);

  if (!checkin) {
    return res.status(404).json({ erro: 'Check-in nao encontrado.' });
  }

  return res.json(checkin);
});

module.exports = router;