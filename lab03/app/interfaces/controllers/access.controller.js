const AccessService = require("../../application/access.service");
const {
  createDatabaseClient,
} = require("../../infrastructure/database/pg.config");

// Instanciação do serviço injetando a fábrica de clientes do banco
const accessService = new AccessService(createDatabaseClient);

async function handleAccessRequest(req, res) {
  try {
    const result = await accessService.executeLogAndCount();

    return res.status(200).json({
      status: "success",
      meta: {
        message: "Acesso processado e persistido.",
      },
      data: {
        handled_by: result.container,
        total_historical_hits: result.totalAccesses,
      },
    });
  } catch (error) {
    // O controlador intercepta o erro da aplicação e define o status HTTP correto
    return res.status(500).json({
      status: "error",
      error: {
        message: error.message,
        details:
          "Verifique se o contêiner do banco de dados está online e acessível.",
      },
    });
  }
}

module.exports = { handleAccessRequest };