# lab-Igor_Almenara
Laboratório para aplicação de conceitos de Bounded Contexts e modelo de escalabilidade do Cubo AKF para modernização de arquitetura de um e-commerce legado "MonolitoShop"

## Laboratórios

- [Lab 01](lab01/) — Bounded Contexts e modelo de escalabilidade do Cubo AKF.
- [Lab 02](lab02/) — Portas, variáveis de ambiente e volumes (Bind Mounts) no Docker. O laboratório demonstra a execução de uma mesma imagem Node.js com configurações distintas e o acesso a dados do sistema hospedeiro sem reconstrução da imagem. A documentação inclui as evidências de execução e uma análise do `.dockerignore` no contexto de CI/CD.
- [Lab 03](lab03/) — Docker Compose, arquitetura em camadas, persistência em PostgreSQL e escalabilidade horizontal com Nginx. O laboratório demonstra a evolução de uma API Node.js de uma para três instâncias, com balanceamento de carga Round-Robin e contagem histórica de acessos compartilhada no banco de dados.
