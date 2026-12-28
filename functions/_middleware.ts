
interface Env {
  MAINTENANCE_MODE?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
  next: () => Promise<Response>;
}

const MAINTENANCE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#080d18">
  <title>SCI-FI DATA | Coming Back Soon</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
      background: #080d18;
      color: #f8fafc;
      font-family: system-ui, sans-serif;
      text-align: center;
    }
    main { max-width: 560px; }
    .brand {
      color: #38bdf8;
      font-weight: 800;
      font-size: 19px;
      letter-spacing: 2px;
    }
    .icon {
      font-size: 58px;
      margin: 38px 0 18px;
    }
    h1 {
      font-size: clamp(30px, 7vw, 48px);
      margin: 0 0 18px;
    }
    p {
      color: #a8b4c7;
      line-height: 1.8;
      font-size: 16px;
    }
    .status {
      display: inline-block;
      margin-top: 25px;
      padding: 10px 17px;
      border: 1px solid #26364c;
      border-radius: 30px;
      color: #7dd3fc;
      font-size: 13px;
    }
    footer {
      margin-top: 65px;
      color: #64748b;
      font-size: 12px;
    }
  </style>
</head>
<body>
  <main>
    <div class="brand">SCI-FI DATA</div>
    <div class="icon">🛠️</div>
    <h1>We'll be back soon.</h1>
    <p>
      We're currently making improvements to SCI-FI DATA
      to give you a better and more reliable experience.
    </p>
    <p>
      Our services are temporarily unavailable.
      Your patience is appreciated.
    </p>
    <div class="status">● Scheduled maintenance</div>
    <footer>
      © SCI-FI DATA. All rights reserved.
    </footer>
  </main>
</body>
</html>`;

export async function onRequest(
  context: PagesContext
): Promise<Response> {
  const enabled =
    context
    .env.MAINTENANCE_MODE?.trim().toLowerCase() === "true";

if (!enabled) {
  const response = await context.next();

  const headers = new Headers(response.headers);
  headers.set("X-Maintenance-Middleware", "reached");

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

  const headers = new Headers({
    "Content-Type": "text/html; charset=UTF-8",
    "Cache-Control": "no-store, no-cache, must-revalidate",
    "Retry-After": "3600",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Content-Security-Policy":
      "default-src 'none'; style-src 'unsafe-inline'; " +
      "base-uri 'none'; frame-ancestors 'none'",
  });

  return new Response(
    context.request.method === "HEAD" ? null : MAINTENANCE_HTML,
    {
      status: 503,
      headers,
    }
  );
}
