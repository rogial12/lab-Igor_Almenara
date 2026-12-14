# 🐳 Laboratório Prático: Docker (Portas, Env e Volumes)

**Disciplina:** Engenharia de Aplicações Web Backend  
**Aluno:** Igor Almenara Carneiro  

---

## 🎯 Passo 1: Mapeamento de Portas
**Objetivo:** Compreender a diferença entre a porta do host e a porta do container.

- **Comando executado para subir o container (`container-portas`):**

  ```bash
  docker run -d --name container-portas -p 9090:4000 api-node-classroom:1.1
  ```

- **Evidência (Print ou Saída do Terminal) do acesso em `http://localhost:9090`:**

  ```text
  PS> curl.exe http://localhost:9090
  {"status":"Online","message":"API executando com sucesso","requests":1}
  ```

Evidência complementar da construção da imagem (trecho final do terminal, sem as atualizações repetidas):

```text
PS> docker build -t api-node-classroom:1.1 .
[+] Building 29.5s (10/10) FINISHED                                                                docker:desktop-linux
=> [internal] load build definition from Dockerfile                                                               0.1s
 => => transferring dockerfile: 206B                                                                               0.0s
 => [internal] load metadata for docker.io/library/node:20-alpine                                                  2.4s
 => [internal] load .dockerignore                                                                                  0.1s
 => => transferring context: 149B                                                                                  0.0s
 => [1/5] FROM docker.io/library/node:20-alpine@sha256:fb4cd12c85ee03686f6af5362a0b0d56d50c58a04632e6c0fb8363f609  6.9s
 => => resolve docker.io/library/node:20-alpine@sha256:fb4cd12c85ee03686f6af5362a0b0d56d50c58a04632e6c0fb8363f609  0.1s
 => => sha256:fff4e2c1b189bf87d63ad8bd07f7f4eb288d6f2b6a07a8bb44c60e8c075d2096 445B / 445B                         0.2s
 => => sha256:b2cbbfe903b0821005780971ddc5892edcc4ce74c5a48d82e1d2b382edac3122 1.26MB / 1.26MB                     0.8s
 => => sha256:4feea04c154301db6f4a496efa397b3db96603b1c009c797cfdde77bea8b3287 43.23MB / 43.23MB                   2.7s
 => => sha256:6a0ac1617861a677b045b7ff88545213ec31c0ff08763195a70a4a5adda577bb 3.86MB / 3.86MB                     1.4s
 => => extracting sha256:6a0ac1617861a677b045b7ff88545213ec31c0ff08763195a70a4a5adda577bb                          0.3s
 => => extracting sha256:4feea04c154301db6f4a496efa397b3db96603b1c009c797cfdde77bea8b3287                          3.6s
 => => extracting sha256:b2cbbfe903b0821005780971ddc5892edcc4ce74c5a48d82e1d2b382edac3122                          0.2s
 => => extracting sha256:fff4e2c1b189bf87d63ad8bd07f7f4eb288d6f2b6a07a8bb44c60e8c075d2096                          0.0s
 => [internal] load build context                                                                                  0.2s
 => => transferring context: 35.14kB                                                                               0.0s
 => [2/5] WORKDIR /usr/src/app                                                                                    12.9s
 => [3/5] COPY app/package*.json ./                                                                                0.5s
 => [4/5] RUN npm ci --omit=dev                                                                                    2.7s
 => [5/5] COPY app/ ./                                                                                             0.4s
 => exporting to image                                                                                             2.9s
 => => exporting layers                                                                                            2.1s
 => => exporting manifest sha256:ea45621b8edfc3bc66203cf1facf58457ec0aaf5b3032632a2e879cfcec0eca0                  0.0s
 => => exporting config sha256:25e7cc643c9aa73398a2a9ac4d4995467e2b0e81b71b6b2cddf59ec68b3a486e                    0.0s
 => => exporting attestation manifest sha256:1e9f76b32d9a86d2541790fa8c0e298cdcf60ef6a7bcf44a6135b8b49b8f81e7      0.1s
 => => exporting manifest list sha256:4616ed422c50fd41cd65332bd8df144c966623fd50296a99b79c6a8002f04838             0.0s
 => => naming to docker.io/library/api-node-classroom:1.1                                                          0.0s
 => => unpacking to docker.io/library/api-node-classroom:1.1                                                       0.6s

PS> docker images
IMAGE                    ID             DISK USAGE   CONTENT SIZE   EXTRA
api-node-classroom:1.1   4616ed422c50        202MB         49.9MB
```

---

## 🎯 Passo 2: Variáveis de Ambiente (Configuração Dinâmica)
**Objetivo:** Demonstração do padrão *The Twelve-Factor App* injetando comportamentos diferentes na mesma imagem.

- **Comandos executados para subir os containers (`container-prod` e `container-test`):**

  ```bash
  docker run -d --name container-prod -p 8081:4000 -e APP_MESSAGE="Ambiente de Produção" api-node-classroom:1.1
  docker run -d --name container-test -p 8082:4000 -e APP_MESSAGE="Ambiente de Testes" api-node-classroom:1.1
  ```

- **Evidência do acesso em `http://localhost:8081/info` (Produção):**

  ```text
  PS> curl.exe http://localhost:8081/info
  {"environment_message":"Ambiente de Produção","port":"4000"}
  ```

- **Evidência do acesso em `http://localhost:8082/info` (Testes):**

  ```text
  PS> curl.exe http://localhost:8082/info
  {"environment_message":"Ambiente de Testes","port":"4000"}
  ```

*(Opcional)* **Utilizou o arquivo `.env`? Descreva brevemente como foi feito:**
> Não. As variáveis de ambiente foram injetadas diretamente nos containers por meio da flag `-e`.

---

## 🎯 Passo 3: Volumes e Bind Mounts
**Objetivo:** Leitura de dados do sistema hospedeiro em tempo real sem reconstruir a imagem.

- **Comando executado para subir o container com o volume (`container-volume`):**

  ```bash
  docker run -d --name container-volume -p 8083:4000 -v "${PWD}/app/dados/aviso.txt:/usr/src/app/dados/aviso.txt" api-node-classroom:1.1
  ```

- **Evidência 1: Acesso em `http://localhost:8083/aviso` (Texto Original):**

  ```text
  PS> Get-Content .\app\dados\aviso.txt
  Aviso inicial: arquivo montado via Bind Mount no Docker!
  PS> curl.exe http://localhost:8083/aviso
  {"aviso":"Aviso inicial: arquivo montado via Bind Mount no Docker!"}
  ```

- **Evidência 2: Acesso em `http://localhost:8083/aviso` (Após alterar o arquivo `aviso.txt` localmente):**

  ```text
  PS> Set-Content -Path .\app\dados\aviso.txt -Value "Aviso atualizado diretamente na maquina hospedeira."
  PS> curl.exe http://localhost:8083/aviso
  {"aviso":"Aviso atualizado diretamente na maquina hospedeira."}
  ```

A alteração foi refletida na resposta da API sem reiniciar o container ou reconstruir a imagem.

Evidência complementar da execução simultânea dos quatro containers:

```text
PS> docker ps
CONTAINER ID   IMAGE                    COMMAND                  CREATED          STATUS          PORTS                                         NAMES
f1ff205ca558   api-node-classroom:1.1   "docker-entrypoint.s…"   18 seconds ago   Up 17 seconds   0.0.0.0:8083->4000/tcp, [::]:8083->4000/tcp   container-volume
3f2af1ec60f9   api-node-classroom:1.1   "docker-entrypoint.s…"   2 minutes ago    Up 2 minutes    0.0.0.0:8082->4000/tcp, [::]:8082->4000/tcp   container-test
d5274bc30687   api-node-classroom:1.1   "docker-entrypoint.s…"   2 minutes ago    Up 2 minutes    0.0.0.0:8081->4000/tcp, [::]:8081->4000/tcp   container-prod
5f84541688db   api-node-classroom:1.1   "docker-entrypoint.s…"   3 minutes ago    Up 3 minutes    0.0.0.0:9090->4000/tcp, [::]:9090->4000/tcp   container-portas
```

---

## 🛡️ Passo 4: Análise Teórica e Boas Práticas (.dockerignore)

**Justifique, sob uma visão arquitetural de CI/CD, por que é crítico ignorar arquivos locais (como `.env`, `aviso.txt` e pastas de `dados/`) na construção da imagem utilizando o `.dockerignore`:**

> Arquivos `.env` podem conter senhas, tokens e chaves de acesso. Se esses arquivos forem incorporados à imagem durante o build, as credenciais poderão ser expostas quando a imagem for distribuída por um registry em um pipeline de CI/CD. Mesmo que sejam excluídas em uma camada posterior, as informações podem permanecer nas camadas anteriores. O `.dockerignore` impede que esses arquivos sejam enviados ao contexto de construção. As configurações sensíveis devem ser fornecidas de forma segura em tempo de execução, sem fazer parte da imagem.
>
> Ignorar arquivos de dados locais e a pasta `node_modules` também evita o inchaço (bloat) da imagem, reduzindo o volume de dados transferidos e podendo diminuir o tempo de build e deploy. Além disso, dependências instaladas no Windows podem ser incompatíveis com o ambiente Linux do container. Por isso, é preferível instalá-las durante o build com `npm ci --omit=dev`, utilizando o `package-lock.json`. Os dados locais podem ser disponibilizados por Bind Mounts, permitindo reutilizar a mesma imagem em diferentes ambientes sem reconstruí-la a cada alteração de dados.

Conteúdo do `.dockerignore`:

```text
node_modules
**/node_modules
npm-debug.log
.git
.env
**/.env
aviso.txt
**/aviso.txt
dados/
**/dados/
```

Evidência complementar de que o arquivo `aviso.txt` está ausente no container sem Bind Mount:

```text
PS> docker exec container-portas ls /usr/src/app/dados/aviso.txt
ls: /usr/src/app/dados/aviso.txt: No such file or directory
```
