<#
.SYNOPSIS
  Rebuilds precompiled Tailwind CSS (tailwind.min.css) and syncs BiteFlow.StaffWeb
  and BiteFlow.OwnerWeb into deploy/staff-vercel and deploy/owner-vercel for Vercel.
#>
$ErrorActionPreference = "Stop"
$utf8 = New-Object System.Text.UTF8Encoding($false)

Write-Host "[1/3] Compiling Tailwind CSS..." -ForegroundColor Cyan
npx.cmd -y tailwindcss@3.4.17 `
  -i src/BiteFlow.StaffWeb/wwwroot/css/tailwind-input.css `
  -o src/BiteFlow.StaffWeb/wwwroot/css/tailwind.min.css `
  --content "src/BiteFlow.StaffWeb/Pages/**/*.cshtml,src/BiteFlow.StaffWeb/wwwroot/**/*.js" `
  --minify

npx.cmd -y tailwindcss@3.4.17 `
  -i src/BiteFlow.StaffWeb/wwwroot/css/tailwind-input.css `
  -o src/BiteFlow.OwnerWeb/wwwroot/css/tailwind.min.css `
  --content "src/BiteFlow.OwnerWeb/Pages/**/*.cshtml,src/BiteFlow.OwnerWeb/wwwroot/**/*.js" `
  --minify

Write-Host "[2/3] Syncing static assets to deploy/..." -ForegroundColor Cyan
Copy-Item "src\BiteFlow.StaffWeb\wwwroot\*" "deploy\staff-vercel\" -Recurse -Force
Copy-Item "src\BiteFlow.OwnerWeb\wwwroot\*" "deploy\owner-vercel\" -Recurse -Force
Remove-Item "deploy\staff-vercel\css\tailwind-input.css" -Force -ErrorAction SilentlyContinue

function Render-Razor($layout, $pagePath, $outPath) {
  $raw = [System.IO.File]::ReadAllText($pagePath, $utf8)
  $title = "BiteFlow"
  if ($raw -match 'ViewData\["Title"\]\s*=\s*"([^"]+)"') { $title = $matches[1] }
  $modals = ""
  if ($raw -match '(?s)@section\s+Modals\s*\{(.*?)\}') { $modals = $matches[1].Trim() }
  $scripts = ""
  if ($raw -match '(?s)@section\s+Scripts\s*\{(.*?)\}') { $scripts = $matches[1].Trim() }
  $body = $raw -replace '(?s)^@page\s*', '' -replace '(?s)@\{.*?\}', '' -replace '(?s)@section\s+Modals\s*\{.*?\}', '' -replace '(?s)@section\s+Scripts\s*\{.*?\}', ''
  $html = $layout.Replace('@ViewData["Title"]', $title).Replace('@RenderBody()', $body.Trim()).Replace('@await RenderSectionAsync("Modals", required: false)', $modals).Replace('@await RenderSectionAsync("Scripts", required: false)', $scripts).Replace('~/', '/').Replace(' asp-append-version="true"', '')
  [System.IO.File]::WriteAllText($outPath, $html, $utf8)
}

function Render-Standalone($pagePath, $outPath) {
  $html = [System.IO.File]::ReadAllText($pagePath, $utf8) -replace '(?s)^@page\s*@\{.*?\}', ''
  $html = $html.Trim().Replace('~/', '/').Replace(' asp-append-version="true"', '')
  [System.IO.File]::WriteAllText($outPath, $html, $utf8)
}

Write-Host "[3/3] Rendering UTF-8 HTML pages..." -ForegroundColor Cyan
$staffLayout = [System.IO.File]::ReadAllText("src\BiteFlow.StaffWeb\Pages\Shared\_Layout.cshtml", $utf8)
Render-Razor $staffLayout "src\BiteFlow.StaffWeb\Pages\Index.cshtml" "deploy\staff-vercel\index.html"
Render-Razor $staffLayout "src\BiteFlow.StaffWeb\Pages\Antrean.cshtml" "deploy\staff-vercel\antrean.html"
Render-Razor $staffLayout "src\BiteFlow.StaffWeb\Pages\Stok.cshtml" "deploy\staff-vercel\stok.html"
Render-Razor $staffLayout "src\BiteFlow.StaffWeb\Pages\Brand.cshtml" "deploy\staff-vercel\brand.html"
Render-Standalone "src\BiteFlow.StaffWeb\Pages\Login.cshtml" "deploy\staff-vercel\login.html"

$ownerLayout = [System.IO.File]::ReadAllText("src\BiteFlow.OwnerWeb\Pages\Shared\_Layout.cshtml", $utf8)
Render-Razor $ownerLayout "src\BiteFlow.OwnerWeb\Pages\Dashboard.cshtml" "deploy\owner-vercel\dashboard.html"
Render-Razor $ownerLayout "src\BiteFlow.OwnerWeb\Pages\Laporan.cshtml" "deploy\owner-vercel\laporan.html"
Render-Razor $ownerLayout "src\BiteFlow.OwnerWeb\Pages\Stok.cshtml" "deploy\owner-vercel\stok.html"
Render-Standalone "src\BiteFlow.OwnerWeb\Pages\Login.cshtml" "deploy\owner-vercel\login.html"

Write-Host "Done! Ready to git add, commit, and push to update Vercel." -ForegroundColor Green
