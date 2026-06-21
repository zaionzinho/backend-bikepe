<div align="center">

# 🚲 BikePE Backend

**API REST para persistir o relacionamento entre a localização do usuário e as estações de bike compartilhada do Recife (Bike PE)**

![Node.js](https://img.shields.io/badge/Node.js-22%2B-339933?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.21-000000?style=flat-square&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-nativo%20(node%3Asqlite)-003B57?style=flat-square&logo=sqlite&logoColor=white)
![Licença](https://img.shields.io/badge/Licença-MIT-blue?style=flat-square)

Backend desenvolvido para a Atividade Final / Recuperação da disciplina de Desenvolvimento Mobile — SENAC

</div>

---

## 📌 Sobre o projeto

Este backend é o par do aplicativo **[app-bikepe](#)** (React Native). Sua função é **persistir o relacionamento entre a localização geográfica do usuário e uma estação de bike** consultada na API do [Dados Recife](https://dados.recife.pe.gov.br) (conjunto de dados *Estações de Bikes - BIKE PE*).

Sempre que o usuário faz um **check-in** em uma estação no aplicativo, o app envia:
- os dados da estação (vindos da API do Dados Recife);
- a localização atual do usuário (capturada via geolocalização do dispositivo);

para este backend, que salva o registro em um banco SQLite local e calcula automaticamente a distância entre o usuário e a estação no momento do check-in.

## 🗂️ Estrutura do projeto

```
backend-bikepe/
├── src/
│   ├── db/
│   │   └── database.js      # Conexão com o SQLite e criação da tabela
│   ├── routes/
│   │   └── checkins.js      # Rotas POST /checkins e GET /checkins
│   └── server.js            # Ponto de entrada: configura o Express
├── package.json
└── README.md
```

## 🔌 Rotas disponíveis

| Método | Rota             | Descrição                                                  |
|--------|-------------------|--------------------------------------------------------------|
| GET    | `/`               | Healthcheck simples, confirma que a API está no ar           |
| POST   | `/checkins`       | Cria um novo check-in (localização do usuário + estação)     |
| GET    | `/checkins`       | Lista todos os check-ins salvos (mais recentes primeiro)     |
| GET    | `/checkins/:id`   | Busca um check-in específico pelo id                         |

### Exemplo de `POST /checkins`

**Requisição:**
```json
{
  "estacaoId": "1",
  "estacaoNome": "1 - Prefeitura",
  "estacaoEndereco": "Av Cais do Apolo, em frente a estação de BRT Forte do Brum",
  "estacaoLatitude": -8.055353,
  "estacaoLongitude": -34.871916,
  "usuarioLatitude": -8.0539,
  "usuarioLongitude": -34.8825
}
```

**Resposta (201 Created):**
```json
{
  "id": 1,
  "estacao_id": "1",
  "estacao_nome": "1 - Prefeitura",
  "estacao_endereco": "Av Cais do Apolo, em frente a estação de BRT Forte do Brum",
  "estacao_latitude": -8.055353,
  "estacao_longitude": -34.871916,
  "usuario_latitude": -8.0539,
  "usuario_longitude": -34.8825,
  "distancia_metros": 1619.19,
  "criado_em": "2026-06-21 15:52:40"
}
```

## 🛠️ Tecnologias utilizadas

- **[Node.js](https://nodejs.org/)** (18+) — ambiente de execução
- **[Express](https://expressjs.com/)** — framework para criação da API REST
- **`node:fs` / `node:path`** — módulos **nativos** do Node.js usados para persistir os dados em um arquivo `database.json`, sem necessidade de instalar ou configurar um banco de dados externo
- **[cors](https://www.npmjs.com/package/cors)** — middleware para liberar requisições vindas do aplicativo mobile

> 💡 Optamos por um armazenamento simples em arquivo JSON (lido e escrito com os módulos nativos `fs`/`path`) em vez de um banco como SQLite, justamente para evitar qualquer dependência de versão específica do Node ou de compilação nativa (algo comum em pacotes como `better-sqlite3` ou `sqlite3`). O resultado é um projeto que roda em qualquer máquina com Node 18 ou superior, sem nenhuma configuração extra de banco de dados.

## ⚙️ Como configurar e rodar localmente

### Pré-requisitos
- [Node.js](https://nodejs.org/) versão **18 ou superior**

### Passo a passo

```bash
# 1. Clone o repositório
git clone https://github.com/SEU_USUARIO/backend-bikepe.git
cd backend-bikepe

# 2. Instale as dependências
npm install

# 3. Inicie o servidor
npm start
```

O servidor sobe em `http://localhost:3000`. O arquivo `database.json` é criado automaticamente na raiz do projeto na primeira execução — não é necessário nenhuma configuração de banco de dados adicional.

### Testando rapidamente com `curl`

```bash
# Criar um check-in
curl -X POST http://localhost:3000/checkins \
  -H "Content-Type: application/json" \
  -d '{
    "estacaoId": "1",
    "estacaoNome": "1 - Prefeitura",
    "estacaoEndereco": "Av Cais do Apolo",
    "estacaoLatitude": -8.055353,
    "estacaoLongitude": -34.871916,
    "usuarioLatitude": -8.0539,
    "usuarioLongitude": -34.8825
  }'

# Listar check-ins
curl http://localhost:3000/checkins
```

## 🔗 Integração com o app mobile

O aplicativo React Native consome este backend através do arquivo `src/services/backendApi.js`. Por padrão, a `BASE_URL` aponta para `http://localhost:3000`, mas pode precisar de ajuste dependendo de onde o app está rodando:

- **Emulador Android**: troque `localhost` por `10.0.2.2`
- **Dispositivo físico (Expo Go)**: troque `localhost` pelo IP da máquina na rede local (ex: `192.168.0.10`)
- **Simulador iOS**: `localhost` funciona normalmente

## 📊 Fonte dos dados relacionados

As estações de bike utilizadas nos check-ins vêm da API pública do **[Portal de Dados Abertos da Cidade do Recife](https://dados.recife.pe.gov.br)**, conjunto de dados *Estações de Bikes - BIKE PE* (CKAN `resource_id`: `e6e4ac72-ff15-4c5a-b149-a1943386c031`).

## 👤 Autor

Projeto desenvolvido individualmente como Atividade Final / Recuperação — equipe **Koda Solution**, curso de Análise e Desenvolvimento de Sistemas, SENAC.

## 📄 Licença

Este projeto está sob a licença MIT — sinta-se livre para usar como referência de estudo.