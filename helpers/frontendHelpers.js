import fs from "fs";
import path from "path";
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
