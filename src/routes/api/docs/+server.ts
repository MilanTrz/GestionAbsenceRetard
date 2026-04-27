import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { RequestHandler } from './$types';

const ROUTES_ROOT = path.resolve(process.cwd(), 'src', 'routes', 'api');
const HTTP_METHODS = ['get', 'post', 'put', 'patch', 'delete', 'options', 'head'] as const;

type HttpMethod = (typeof HTTP_METHODS)[number];

async function listRouteFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const results = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        return listRouteFiles(entryPath);
      }

      if (entry.isFile() && entry.name === '+server.ts') {
        return [entryPath];
      }

      return [];
    })
  );

  return results.flat();
}

function toOpenApiPath(routeFilePath: string): string {
  const routeDirectory = path.dirname(path.relative(ROUTES_ROOT, routeFilePath));
  const normalized = routeDirectory.split(path.sep).join('/');
  const withParameters = normalized.replace(/\[(\.\.\.)?([^\]]+)\]/g, (_match, spread, parameter) => {
    return spread ? `{${parameter}*}` : `{${parameter}}`;
  });

  return `/api${withParameters ? `/${withParameters}` : ''}`;
}

function extractMethods(content: string): HttpMethod[] {
  const methods = new Set<HttpMethod>();

  for (const method of HTTP_METHODS) {
    const upperMethod = method.toUpperCase();
    const functionPattern = new RegExp(`export\\s+async\\s+function\\s+${upperMethod}\\b`, 'm');
    const constPattern = new RegExp(`export\\s+const\\s+${upperMethod}\\s*[:=]`, 'm');

    if (functionPattern.test(content) || constPattern.test(content)) {
      methods.add(method);
    }
  }

  return [...methods];
}

function toSentenceCase(value: string) {
  if (!value) {
    return value;
  }

  return value.charAt(0).toUpperCase() + value.slice(1);
}

function cleanSegment(segment: string) {
  return segment
    .replace(/[{}*]/g, '')
    .replace(/[-_]/g, ' ')
    .trim();
}

function getOperationText(method: HttpMethod, routePath: string) {
  const parts = routePath.split('/').filter(Boolean).slice(1);
  const resource = cleanSegment(parts[parts.length - 1] ?? 'resource') || 'resource';
  const context = parts
    .slice(0, -1)
    .map((part) => cleanSegment(part))
    .filter(Boolean)
    .join(' / ');

  const verbMap: Record<HttpMethod, string> = {
    get: 'Retrieve',
    post: 'Create',
    put: 'Replace',
    patch: 'Update',
    delete: 'Delete',
    options: 'Describe',
    head: 'Check'
  };

  const verb = verbMap[method];
  const summary = `${verb} ${resource}`;
  const description = context
    ? `${verb} ${resource} within ${context}.`
    : `${verb} ${resource}.`;

  return { summary: toSentenceCase(summary), description: toSentenceCase(description) };
}

function buildSwaggerHtml(spec: object) {
  const serializedSpec = JSON.stringify(spec).replace(/<\//g, '<\\/');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>API Docs - Swagger</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
    <style>
      body {
        margin: 0;
        background: #fafafa;
      }
      #swagger-ui {
        max-width: 1200px;
        margin: 0 auto;
      }
    </style>
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
    <script>
      const spec = ${serializedSpec};
      window.ui = SwaggerUIBundle({
        spec,
        dom_id: '#swagger-ui',
        deepLinking: true,
        displayRequestDuration: true,
        persistAuthorization: true
      });
    </script>
  </body>
</html>`;
}

export const GET: RequestHandler = async ({ url }) => {
  const routeFiles = await listRouteFiles(ROUTES_ROOT);
  const paths: Record<string, Record<string, unknown>> = {};

  for (const routeFile of routeFiles) {
    if (routeFile.includes(`${path.sep}docs${path.sep}`) || routeFile.includes(`${path.sep}openapi.json${path.sep}`)) {
      continue;
    }

    const content = await readFile(routeFile, 'utf-8');
    const methods = extractMethods(content);

    if (methods.length === 0) {
      continue;
    }

    const routePath = toOpenApiPath(routeFile);
    const operations: Record<string, unknown> = {};

    for (const method of methods) {
      const operationText = getOperationText(method, routePath);
      operations[method] = {
        summary: operationText.summary,
        description: operationText.description,
        responses: {
          '200': { description: 'Successful response' },
          '401': { description: 'Unauthorized' },
          '500': { description: 'Server error' }
        }
      };
    }

    paths[routePath] = operations;
  }

  const spec = {
    openapi: '3.0.3',
    info: {
      title: 'Gestion Absences Retards API',
      version: '1.0.0',
      description: 'Auto-generated API documentation from SvelteKit server routes.'
    },
    servers: [{ url: url.origin }],
    paths,
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'session'
        }
      }
    }
  };

  return new Response(buildSwaggerHtml(spec), {
    headers: {
      'content-type': 'text/html; charset=utf-8'
    }
  });
};
