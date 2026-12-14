# Relatório de Prática — Docker Compose e Load Balancer com Nginx

**Aluno:** Igor Almenara Carneiro

## Etapa 1: Persistência em Camadas e Docker Compose

- **Saída do `GET /api/status`:**

  ```text
  PS> curl.exe http://localhost:3000/api/status
  {"api":"online","database":"online","message":"Conectado com sucesso! Hora no DB: Mon Dec 14 2026 02:46:04 GMT+0000 (Coordinated Universal Time)"}
  ```

- **Saídas de múltiplas requisições em `GET /api/access`:**

  ```text
  PS> curl.exe http://localhost:3000/api/access
  {"status":"success","meta":{"message":"Acesso processado e persistido."},"data":{"handled_by":"71b946123963","total_historical_hits":1}}
  PS> curl.exe http://localhost:3000/api/access
  {"status":"success","meta":{"message":"Acesso processado e persistido."},"data":{"handled_by":"71b946123963","total_historical_hits":2}}
  PS> curl.exe http://localhost:3000/api/access
  {"status":"success","meta":{"message":"Acesso processado e persistido."},"data":{"handled_by":"71b946123963","total_historical_hits":3}}
  ```

  A mesma instância da API processou as três requisições, e a contagem histórica aumentou de 1 a 3. A consulta direta ao PostgreSQL confirmou a persistência dos registros:

  ```text
  PS> docker compose exec database psql -U admin -d minha_api_db -c "SELECT * FROM access_log;"
   id | server_hostname |        accessed_at
  ----+-----------------+----------------------------
    1 | 71b946123963    | 2026-12-14 02:46:10.947993
    2 | 71b946123963    | 2026-12-14 02:46:11.942641
    3 | 71b946123963    | 2026-12-14 02:46:12.654682
  (3 rows)
  ```

## Etapa 2: Load Balancer com Nginx (3 Instâncias)

- **Saída do comando `docker compose ps`:**

  ```text
  PS> docker compose ps
  NAME                          IMAGE                     COMMAND                  SERVICE    CREATED          STATUS          PORTS
  app-projeto-backend-api-1     app-projeto-backend-api   "docker-entrypoint.s…"   api        12 seconds ago   Up 10 seconds   3000/tcp
  app-projeto-backend-api-2     app-projeto-backend-api   "docker-entrypoint.s…"   api        12 seconds ago   Up 9 seconds    3000/tcp
  app-projeto-backend-api-3     app-projeto-backend-api   "docker-entrypoint.s…"   api        12 seconds ago   Up 9 seconds    3000/tcp
  app-projeto-backend-nginx-1   nginx:alpine              "/docker-entrypoint.…"   nginx      11 seconds ago   Up 9 seconds    0.0.0.0:8080->80/tcp, [::]:8080->80/tcp
  meu_postgres                  postgres:15-alpine        "docker-entrypoint.s…"   database   3 minutes ago    Up 3 minutes    0.0.0.0:5432->5432/tcp, [::]:5432->5432/tcp
  ```

  Os cinco contêineres estavam ativos. O teste de status por meio do Nginx também confirmou a comunicação com o banco:

  ```text
  PS> curl.exe http://localhost:8080/api/status
  {"api":"online","database":"online","message":"Conectado com sucesso! Hora no DB: Mon Dec 14 2026 02:49:12 GMT+0000 (Coordinated Universal Time)"}
  ```

- **Saídas de 6+ requisições em `GET /api/access` via Nginx:**

  ```text
  PS> 1..6 | ForEach-Object {
  >>     curl.exe -sS http://localhost:8080/api/access
  >>     Write-Host ""
  >> }
  {"status":"success","meta":{"message":"Acesso processado e persistido."},"data":{"handled_by":"c7aef66a44d8","total_historical_hits":4}}
  {"status":"success","meta":{"message":"Acesso processado e persistido."},"data":{"handled_by":"fe73fd1abd38","total_historical_hits":5}}
  {"status":"success","meta":{"message":"Acesso processado e persistido."},"data":{"handled_by":"73120d212a3a","total_historical_hits":6}}
  {"status":"success","meta":{"message":"Acesso processado e persistido."},"data":{"handled_by":"c7aef66a44d8","total_historical_hits":7}}
  {"status":"success","meta":{"message":"Acesso processado e persistido."},"data":{"handled_by":"fe73fd1abd38","total_historical_hits":8}}
  {"status":"success","meta":{"message":"Acesso processado e persistido."},"data":{"handled_by":"73120d212a3a","total_historical_hits":9}}
  ```

  O campo `handled_by` alternou entre três identificadores distintos, com duas requisições processadas por cada réplica. A contagem continuou a partir dos três acessos da Etapa 1, chegando a nove. A consulta direta ao PostgreSQL confirmou a manutenção do histórico:

  ```text
  PS> docker compose exec database psql -U admin -d minha_api_db -c "SELECT * FROM access_log ORDER BY id;"
   id | server_hostname |        accessed_at
  ----+-----------------+----------------------------
    1 | 71b946123963    | 2026-12-14 02:46:10.947993
    2 | 71b946123963    | 2026-12-14 02:46:11.942641
    3 | 71b946123963    | 2026-12-14 02:46:12.654682
    4 | c7aef66a44d8    | 2026-12-14 02:49:49.257967
    5 | fe73fd1abd38    | 2026-12-14 02:49:49.386082
    6 | 73120d212a3a    | 2026-12-14 02:49:49.436948
    7 | c7aef66a44d8    | 2026-12-14 02:49:49.474956
    8 | fe73fd1abd38    | 2026-12-14 02:49:49.514218
    9 | 73120d212a3a    | 2026-12-14 02:49:49.554802
  (9 rows)
  ```

## Análise Teórica e Boas Práticas

1. **Por que foi necessário remover a diretiva `ports` do serviço da aplicação ao escalar para 3 réplicas?**

   Na primeira configuração, a diretiva 'ports' associava a porta 3000 do host à porta 3000 do contêiner. Ao criar três réplicas, todas tentariam utilizar a mesma porta do host, daí provocando um conflito. Com a remoção desse mapeamento, cada instÂncia pode continuar utilizando sua própria porta interna 3000. O Nginx recebe as requisições na porta 8000 do host e distribui o tráfego entre as réplicas pela rede interna do Docker, utilizando Round-Robin.
   

2. **Qual o papel do volume persistente no PostgreSQL e da característica *stateless* da API nesse cenário de balanceamento de carga?**

  O volume persistente no PostgreSQL mantém os dados do PostgreSQL independentes do ciclo de vida dos contêineres. Dessa forma, os registros não são perdidos quando as instâncias da API são recriadas ou quando o banco é recriado utilizando o mesmo volume. Na rota /api/access, o histórico não fica armazenado na memória de cada instância: os acessos são registrados e contabilizados em um banco compartilhado. Isso permite que qualquer réplica processe uma requisição sem depender do estado local das outras. 
  

