// A stand-in for Google's sign-in, used only by scripts/qa/audit.mjs, so
// "Continue with Google" can be tested end to end without a real Google
// account. It speaks just enough OpenID Connect for Auth.js: discovery,
// authorize (approves straight away as whoever the audit chose), token with
// PKCE, userinfo and the signing keys. It runs only while the audit runs.
import { createHash, generateKeyPairSync, randomBytes, sign } from "node:crypto";
import http from "node:http";

const base64Url = (value) => Buffer.from(value).toString("base64url");

/**
 * Starts the stand-in at `issuerUrl` (from AUTH_GOOGLE_ISSUER). Returns
 * `signInAs(identity)` to choose who the next sign-in is, and `close()`.
 */
export async function startMockGoogle({ issuerUrl, clientId, clientSecret }) {
  const issuer = issuerUrl.replace(/\/$/, "");
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const keyId = "qa-key";
  const issuedCodes = new Map();
  let nextIdentity = null;

  function createIdToken(claims) {
    const header = base64Url(JSON.stringify({ alg: "RS256", typ: "JWT", kid: keyId }));
    const payload = base64Url(JSON.stringify(claims));
    const signature = sign("RSA-SHA256", Buffer.from(`${header}.${payload}`), privateKey).toString("base64url");
    return `${header}.${payload}.${signature}`;
  }

  function sendJson(response, status, body) {
    response.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
    response.end(JSON.stringify(body));
  }

  async function readBody(request) {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    return Buffer.concat(chunks).toString("utf8");
  }

  function isClientAuthenticated(request, form) {
    const basic = request.headers.authorization?.match(/^Basic (.+)$/)?.[1];
    if (basic) {
      const [id, secret] = Buffer.from(basic, "base64").toString("utf8").split(":").map(decodeURIComponent);
      return id === clientId && secret === clientSecret;
    }
    return form.get("client_id") === clientId && form.get("client_secret") === clientSecret;
  }

  const server = http.createServer(async (request, response) => {
    const url = new URL(request.url, issuer);

    if (url.pathname === "/.well-known/openid-configuration") {
      return sendJson(response, 200, {
        issuer,
        authorization_endpoint: `${issuer}/authorize`,
        token_endpoint: `${issuer}/token`,
        userinfo_endpoint: `${issuer}/userinfo`,
        jwks_uri: `${issuer}/jwks`,
        response_types_supported: ["code"],
        subject_types_supported: ["public"],
        id_token_signing_alg_values_supported: ["RS256"],
        code_challenge_methods_supported: ["S256"],
      });
    }

    if (url.pathname === "/jwks") {
      return sendJson(response, 200, { keys: [{ ...publicKey.export({ format: "jwk" }), kid: keyId, alg: "RS256", use: "sig" }] });
    }

    if (url.pathname === "/authorize") {
      const redirectUri = url.searchParams.get("redirect_uri");
      if (url.searchParams.get("client_id") !== clientId || !redirectUri || !nextIdentity) {
        return sendJson(response, 400, { error: "invalid_request" });
      }
      const code = randomBytes(16).toString("hex");
      issuedCodes.set(code, {
        identity: nextIdentity,
        redirectUri,
        codeChallenge: url.searchParams.get("code_challenge"),
        nonce: url.searchParams.get("nonce"),
      });
      const callback = new URL(redirectUri);
      callback.searchParams.set("code", code);
      for (const name of ["state", "iss"]) {
        const value = name === "iss" ? issuer : url.searchParams.get(name);
        if (value) callback.searchParams.set(name, value);
      }
      response.writeHead(302, { location: callback.toString() });
      return response.end();
    }

    if (url.pathname === "/token" && request.method === "POST") {
      const form = new URLSearchParams(await readBody(request));
      const issued = issuedCodes.get(form.get("code"));
      // A code works once, for the address it was issued to, with the matching PKCE verifier.
      issuedCodes.delete(form.get("code"));
      const verifierHash = createHash("sha256").update(form.get("code_verifier") ?? "").digest("base64url");
      if (!isClientAuthenticated(request, form)) return sendJson(response, 401, { error: "invalid_client" });
      if (!issued || issued.redirectUri !== form.get("redirect_uri") || issued.codeChallenge !== verifierHash) {
        return sendJson(response, 400, { error: "invalid_grant" });
      }
      const now = Math.floor(Date.now() / 1000);
      const claims = {
        iss: issuer,
        aud: clientId,
        sub: `qa-${createHash("sha256").update(issued.identity.email).digest("hex").slice(0, 16)}`,
        iat: now,
        exp: now + 300,
        email: issued.identity.email,
        email_verified: issued.identity.isEmailVerified,
        name: issued.identity.name,
        ...(issued.nonce ? { nonce: issued.nonce } : {}),
      };
      return sendJson(response, 200, {
        access_token: base64Url(JSON.stringify(claims)),
        token_type: "Bearer",
        expires_in: 300,
        id_token: createIdToken(claims),
        scope: "openid profile email",
      });
    }

    if (url.pathname === "/userinfo") {
      const token = request.headers.authorization?.replace(/^Bearer /, "") ?? "";
      try {
        const { sub, email, email_verified, name } = JSON.parse(Buffer.from(token, "base64url").toString("utf8"));
        return sendJson(response, 200, { sub, email, email_verified, name });
      } catch {
        return sendJson(response, 401, { error: "invalid_token" });
      }
    }

    sendJson(response, 404, { error: "not_found" });
  });

  const { port, hostname } = new URL(issuer);
  await new Promise((resolve, reject) => server.listen(Number(port), hostname, resolve).on("error", reject));

  return {
    /** Who the next "Continue with Google" signs in as. */
    signInAs(identity) {
      nextIdentity = identity;
    },
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}
