# RETO

Sistema web para geração de artes de retorno para empresas de guincho.

## Tecnologias principais

- Next.js
- TypeScript
- Konva

## Desenvolvimento

Requer Node.js 20.9 ou superior.

```bash
npm install
npm run dev
```

A aplicação estará disponível em `http://localhost:3000`.

## Validação

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

Os assets utilizados pela aplicação ficam em `public/assets/` e são referenciados por caminhos públicos compatíveis com produção.
