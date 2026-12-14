class AccessLog {
  constructor(id, serverHostname, accessedAt) {
    this.id = id;
    this.serverHostname = serverHostname;
    this.accessedAt = accessedAt;
  }

  static validateHostname(hostname) {
    if (!hostname || typeof hostname !== "string") {
      throw new Error("Hostname inválido para o registro de acesso.");
    }
  }
}

module.exports = AccessLog;