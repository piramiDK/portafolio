# Tech Code Craft Frontend

Frontend en React + Vite + Tailwind CSS para Tech Code Craft.

## Levantar local

```bash
npm install
cp .env.example .env
npm run dev
```

Abre la URL que muestre Vite. Normalmente: `http://localhost:5173`.

## Backend esperado

Por defecto consume:

```env
VITE_API_URL=http://tech-code-craft-api.test/api
```

Si tu backend queda con otro dominio en Herd, cambia ese valor en `.env`.

## Teca asistente virtual

La asistente funciona de dos formas:

1. Si el backend está activo, consulta `/api/teca/ask`.
2. Si el backend no está activo, responde con lógica local para no romper la demo.

Más adelante se puede conectar con IA real usando OpenAI, Dialogflow o un chatbot propio entrenado con preguntas frecuentes.
