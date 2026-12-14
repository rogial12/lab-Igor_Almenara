const os = require("os");
const AccessLog = require("../domain/access-log.entity");

class AccessService {
  constructor(dbClientFactory) {
    this.dbClientFactory = dbClientFactory;
  }

  async executeLogAndCount() {
    const client = this.dbClientFactory();

    try {
      await client.connect();

      const hostname = os.hostname();
      AccessLog.validateHostname(hostname);

      // 1. Registra o acesso atual
      await client.query(
        "INSERT INTO access_log (server_hostname) VALUES ($1)",
        [hostname],
      );

      // 2. Recupera a contagem histórica global
      const countResult = await client.query(
        "SELECT COUNT(*) AS total_accesses FROM access_log",
      );

      await client.end();

      return {
        container: hostname,
        totalAccesses: parseInt(countResult.rows[0].total_accesses, 10),
      };
    } catch (error) {
      // Garante o fechamento da conexão em caso de falha física ou de rede
      try {
        await client.end();
      } catch (_) {}

      console.error(
        "[Application Error] Falha na operação de banco de dados:",
        error.message,
      );

      throw new Error("Erro interno ao processar persistência de dados.");
    }
  }
}

module.exports = AccessService;