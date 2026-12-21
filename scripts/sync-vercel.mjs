import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";

function run(cmd) {
  execSync(cmd, { stdio: "inherit", cwd: root });
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else if (entry.name !== "tailwind-input.css") {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function renderRazor(layout, pagePath, outPath) {
  const raw = fs.readFileSync(pagePath, "utf8");
  const titleMatch = raw.match(/ViewData\["Title"\]\s*=\s*"([^"]+)"/);
  const title = titleMatch ? titleMatch[1] : "BiteFlow";
  const modalsMatch = raw.match(/@section\s+Modals\s*\{([\s\S]*?)\}/);
  const scriptsMatch = raw.match(/@section\s+Scripts\s*\{([\s\S]*?)\}/);
  const modals = modalsMatch ? modalsMatch[1].trim() : "";
  const scripts = scriptsMatch ? scriptsMatch[1].trim() : "";

  const body = raw
    .replace(/^@page\s*/, "")
    .replace(/@\{[\s\S]*?\}/, "")
    .replace(/@section\s+Modals\s*\{[\s\S]*?\}/, "")
    .replace(/@section\s+Scripts\s*\{[\s\S]*?\}/, "")
    .trim();

  const html = layout
    .replaceAll('@ViewData["Title"]', title)
    .replace("@RenderBody()", body)
    .replace('@await RenderSectionAsync("Modals", required: false)', modals)
    .replace('@await RenderSectionAsync("Scripts", required: false)', scripts)
    .replaceAll("~/", "/")
    .replaceAll(' asp-append-version="true"', "");

  fs.writeFileSync(outPath, html, "utf8");
}

function renderStandalone(pagePath, outPath) {
  const raw = fs.readFileSync(pagePath, "utf8");
  const html = raw
    .replace(/^@page\s*@\{[\s\S]*?\}/, "")
    .trim()
    .replaceAll("~/", "/")
    .replaceAll(' asp-append-version="true"', "");
  fs.writeFileSync(outPath, html, "utf8");
}

console.log("[1/3] Compiling Tailwind CSS...");
run(
  `${npxCmd} -y tailwindcss@3.4.17 -i src/BiteFlow.StaffWeb/wwwroot/css/tailwind-input.css -o src/BiteFlow.StaffWeb/wwwroot/css/tailwind.min.css --content "src/BiteFlow.StaffWeb/Pages/**/*.cshtml,src/BiteFlow.StaffWeb/wwwroot/**/*.js" --minify`
);
run(
  `${npxCmd} -y tailwindcss@3.4.17 -i src/BiteFlow.StaffWeb/wwwroot/css/tailwind-input.css -o src/BiteFlow.OwnerWeb/wwwroot/css/tailwind.min.css --content "src/BiteFlow.OwnerWeb/Pages/**/*.cshtml,src/BiteFlow.OwnerWeb/wwwroot/**/*.js" --minify`
);

console.log("[2/3] Syncing static assets to deploy/...");
copyDir("src/BiteFlow.StaffWeb/wwwroot", "deploy/staff-vercel");
copyDir("src/BiteFlow.OwnerWeb/wwwroot", "deploy/owner-vercel");

console.log("[3/3] Rendering UTF-8 HTML pages...");
const staffLayout = fs.readFileSync("src/BiteFlow.StaffWeb/Pages/Shared/_Layout.cshtml", "utf8");
renderRazor(staffLayout, "src/BiteFlow.StaffWeb/Pages/Index.cshtml", "deploy/staff-vercel/index.html");
renderRazor(staffLayout, "src/BiteFlow.StaffWeb/Pages/Antrean.cshtml", "deploy/staff-vercel/antrean.html");
renderRazor(staffLayout, "src/BiteFlow.StaffWeb/Pages/Stok.cshtml", "deploy/staff-vercel/stok.html");
renderRazor(staffLayout, "src/BiteFlow.StaffWeb/Pages/Brand.cshtml", "deploy/staff-vercel/brand.html");
renderStandalone("src/BiteFlow.StaffWeb/Pages/Login.cshtml", "deploy/staff-vercel/login.html");

const ownerLayout = fs.readFileSync("src/BiteFlow.OwnerWeb/Pages/Shared/_Layout.cshtml", "utf8");
renderRazor(ownerLayout, "src/BiteFlow.OwnerWeb/Pages/Dashboard.cshtml", "deploy/owner-vercel/dashboard.html");
renderRazor(ownerLayout, "src/BiteFlow.OwnerWeb/Pages/Laporan.cshtml", "deploy/owner-vercel/laporan.html");
renderRazor(ownerLayout, "src/BiteFlow.OwnerWeb/Pages/Stok.cshtml", "deploy/owner-vercel/stok.html");
renderStandalone("src/BiteFlow.OwnerWeb/Pages/Login.cshtml", "deploy/owner-vercel/login.html");

console.log("Done! deploy/staff-vercel and deploy/owner-vercel are up to date.");
