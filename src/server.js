// src/server.js
//
// Ponto de entrada do backend. Configura o Express, middlewares basicos
// (CORS e JSON parsing) e registra as rotas da aplicacao.

const express = require('express');
const cors = require('cors');
const checkinsRouter = require('./routes/checkins');

const app = express();
const PORT = process.env.PORT || 3000;

// Permite que o app React Native (rodando em outro endereco/porta)
// consiga fazer requisicoes para este backend.
app.use(cors());

// Permite que o servidor entenda corpos de requisicao em JSON.
app.use(express.json());

// Rota raiz, so para confirmar rapidamente que a API esta no ar.
app.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    mensagem: 'API BikePE Backend rodando com sucesso.',
    rotas: {
      criarCheckin: 'POST /checkins',
      listarCheckins: 'GET /checkins',
      buscarCheckin: 'GET /checkins/:id',
    },
  });
});

// Registra as rotas de check-in (POST /checkins e GET /checkins)
app.use(checkinsRouter);

// Middleware simples de tratamento de erros nao previstos
app.use((err, _req, res, _next) => {
  console.error('Erro inesperado:', err);
  res.status(500).json({ erro: 'Erro interno no servidor.' });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
