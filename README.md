# VeículoApp — Frontend Angular 21

Interface web para o sistema de gestão de veículos **Tinnova**, construída com **Angular 21** e **PrimeNG 18** (tema Aura).

---

## Pré-requisitos

| Ferramenta  | Versão mínima |
|-------------|--------------|
| Node.js     | 20.x         |
| npm         | 9.x          |
| Angular CLI | 21.x         |

---

## Instalação

```bash
git clone https://github.com/fabiocurtisvolpe/veiculos-api
cd veiculo-app
npm install
```

---

## Modos de execução

### Com backend real (Java Spring Boot)

```bash
npm start
```
Proxy redireciona `/api/*` → `http://localhost:8080/api/*`

### Modo Mock (sem backend)

```bash
npm run start:mock
```

| Usuário | Senha    | Perfil |
|---------|----------|--------|
| admin   | admin123 | ADMIN  |
| user    | user123  | USER   |

---

## Build de produção

```bash
npm run build:prod
```
Artefato gerado em `dist/veiculo-app/browser/`.

---

## Estrutura

```
src/
├── app/
│   ├── core/
│   │   ├── guards/auth.guard.ts
│   │   ├── interceptors/auth.interceptor.ts
│   │   ├── models/veiculo.model.ts
│   │   └── services/
│   │       ├── auth.service.ts
│   │       ├── veiculo.service.ts
│   │       ├── mock-auth.service.ts
│   │       └── mock-veiculo.service.ts
│   ├── features/
│   │   ├── login/
│   │   └── veiculos/
│   ├── app.config.ts
│   ├── app.config.mock.ts
│   └── app.routes.ts
├── environments/
│   ├── environment.ts
│   ├── environment.mock.ts
│   └── environment.prod.ts
└── main.ts
```

---

## Telas

### Login
- Autenticação JWT (OAuth2 Bearer Token)
- Layout responsivo com painel de marca e formulário

### Listagem de Veículos
- Filtros: marca, ano, cor, faixa de preço
- Tabela paginada e ordenável (lazy load)
- Status Ativo/Inativo com tag colorida
- CRUD completo visível apenas para perfil ADMIN

### Relatório por Marca (modal)
- Gráfico de pizza por marca
- Tabela com quantidade e percentual
- Totalizadores em cards

---

## Segurança (Frontend)

| Ação              | USER | ADMIN |
|-------------------|------|-------|
| Listar/Filtrar    | ✅   | ✅    |
| Ver relatório     | ✅   | ✅    |
| Cadastrar/Editar  | ❌   | ✅    |
| Remover           | ❌   | ✅    |

Perfil extraído do payload JWT. `AuthGuard` protege `/veiculos`. `AuthInterceptor` injeta Bearer token.

---

## Endpoints consumidos

| Método | Endpoint                         |
|--------|----------------------------------|
| POST   | `/auth/token`                    |
| GET    | `/veiculos`                      |
| GET    | `/veiculos/{id}`                 |
| POST   | `/veiculos`                      |
| PUT    | `/veiculos/{id}`                 |
| PATCH  | `/veiculos/{id}`                 |
| DELETE | `/veiculos/{id}`                 |
| GET    | `/veiculos/relatorios/por-marca` |

---

## Tecnologias

| Biblioteca | Uso                        |
|------------|----------------------------|
| Angular 21 | Framework principal        |
| PrimeNG 18 | Componentes UI (Tema Aura) |
| PrimeFlex  | Utilitários CSS            |
| Chart.js 4 | Gráfico de pizza           |
| RxJS 7     | Reatividade                |

