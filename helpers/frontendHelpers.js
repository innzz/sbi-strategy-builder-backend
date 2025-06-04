import fs from "fs";
import path from "path";
import crypto from "crypto";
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
  html = html.replace("</head>", `${envScript}</head>`);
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
