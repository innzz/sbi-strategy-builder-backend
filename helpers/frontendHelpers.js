import fs from "fs";
import path from "path";
import { getCaseInsensitiveKey } from "./commonHelpers.js";

export function injectEnvIntoHTML(buildPath, envMode, backendOrigin) {
  const indexPath = path.join(buildPath, "index.html");
  let html = fs.readFileSync(indexPath, "utf8");
  // Prevent double injection (optional safety check)
  if (html.includes(`window.envLoaded = "${envMode}"`)) {
    console.log(
      `:warning:  Environment already injected for ${envMode}. Skipping...`
    );
    return;
  }
  const envScript = `
        <script>
          window.envLoaded = "${envMode}" ;
        </script>
        <script src="${backendOrigin}/backend/v1/env-config.js"></script>
      `;
  html = html.replace("</title>", `${envScript}</title>`);
  fs.writeFileSync(indexPath, html, "utf8");
  console.log(`Injected env directly into index.html for ${envMode}`);
}

/**
Inject nonce to inline <script> and <style> tags
 */
function injectNonceToInlineTags(html, nonce) {
  // Inject nonce into <script> tags that do not have src and no existing nonce
  html = html.replace(
    /<script(?![^>]*\bsrc=)([^>]*)(?<!\bnonce=)>/gi,
    (match, rest) => {
      if (/\bnonce=/.test(rest)) return match;
      return `<script nonce="${nonce}"${rest}>`;
    }
  );
  // Inject nonce into <style> tags that do not already have nonce
  html = html.replace(/<style([^>]*)(?<!\bnonce=)>/gi, (match, rest) => {
    if (/\bnonce=/.test(rest)) return match;
    return `<style nonce="${nonce}"${rest}>`;
  });
  return html;
}
export function mutateHtmlFileWithNonce(inputPath, nonce = "abc") {
  const absoluteInputPath = path.join(inputPath, "index.html");
  const html = fs.readFileSync(absoluteInputPath, "utf-8");
  const mutatedHtml = injectNonceToInlineTags(html, nonce);
  const outputFile = absoluteInputPath; // overwrite same file if no output given
  fs.writeFileSync(outputFile, mutatedHtml, "utf-8");
  console.log(
    `:white_check_mark: HTML file updated with nonce and saved to: ${outputFile}`
  );
  console.log(`:shield:  Nonce used: ${nonce}`);
}

/**
Injects uid and auth into a script tag in the <head> of the HTML.
Accepts values from headers or query params, case-insensitively.
 *
@param {Object} req - Express request object
@param {string} htmlFilePath - Absolute path to HTML file
@returns {string} - HTML string with injected window.__USER_CTX__
 */
export function injectUserIntoHtml(req, htmlPath) {
  let html = fs.readFileSync(htmlPath, "utf-8");
  // Get uid and auth from headers or query (case-insensitive)
  const getValue = (key) => {
    const variants = [key, key.toUpperCase(), key.toLowerCase()];
    for (const variant of variants) {
      if (req.headers[variant]) return req.headers[variant];
      if (req.query[variant]) return req.query[variant];
    }
    return null;
  };
  const uid = getValue("uid");
  const auth = getValue("auth");
  console.log({ uid, auth });
  const injectionScript = `
    <script>
      window.__USER__ = {
        uid: ${JSON.stringify(uid || null)},
        auth: ${JSON.stringify(auth || null)}
      };
      // Function to delete query params case-insensitively
      (function cleanQueryParams() {
        try {
          const url = new URL(window.location.href);
          const toDelete = ['uid', 'auth'];
          for (const key of toDelete) {
            const keysToDelete = [];
            for (const param of url.searchParams.keys()) {
              if (param.toLowerCase() === key.toLowerCase()) {
                keysToDelete.push(param);
              }
            }
            for (const param of keysToDelete) {
              url.searchParams.delete(param);
            }
          }
          window.history.replaceState({}, document.title, url.pathname + url.search);
        } catch (e) {
          console.warn("Failed to clean URL:", e);
        }
      })();
    </script>
  `;
  // Inject into <head> or <body>
  if (html.includes("</head>")) {
    html = html.replace("</head>", `${injectionScript}</head>`);
  } else if (html.includes("</body>")) {
    html = html.replace("</body>", `${injectionScript}</body>`);
  } else {
    html += injectionScript;
  }
  return html;
}
