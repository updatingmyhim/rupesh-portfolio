import katex from 'katex';
import { equations, morse } from '../equations.js';

export const GET = () =>
  new Response(
    JSON.stringify(
      equations.map(([field, name, tex, text]) => ({
        field,
        name,
        text,
        morse: morse(name),
        html: katex.renderToString(tex, { displayMode: true, throwOnError: true, strict: 'error' }),
      })),
    ),
  );
