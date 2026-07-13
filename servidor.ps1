$ip = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike '127.*' -and $_.PrefixOrigin -ne 'WellKnown' } | Select-Object -First 1).IPAddress
$port = 8080
$root = $PSScriptRoot

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://+`:8080/")

try {
  $listener.Start()
} catch {
  Write-Host "Error: Ejecuta como Administrador o usa el puerto 8080 en localhost" -ForegroundColor Red
  $listener.Prefixes.Clear()
  $listener.Prefixes.Add("http://localhost`:8080/")
  $listener.Start()
  $ip = "localhost"
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   SERVIDOR ACTIVO" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Abre esta URL en tu celular:" -ForegroundColor Yellow
Write-Host "  http://${ip}:${port}" -ForegroundColor White -BackgroundColor DarkBlue
Write-Host ""
Write-Host "Presiona Ctrl+C para detener" -ForegroundColor Gray

while ($listener.IsListening) {
  $context = $listener.GetContext()
  $path = $context.Request.Url.LocalPath
  if ($path -eq "/") { $path = "/index.html" }
  $file = Join-Path $root $path.TrimStart('/').Replace('/', '\')

  if (Test-Path $file) {
    $bytes = [System.IO.File]::ReadAllBytes($file)
    $ext = [System.IO.Path]::GetExtension($file)
    $types = @{
      ".html" = "text/html"; ".css" = "text/css"; ".js" = "application/javascript"
      ".json" = "application/json"; ".png" = "image/png"; ".jpg" = "image/jpeg"
      ".ico" = "image/x-icon"; ".txt" = "text/plain"; ".pdf" = "application/pdf"
    }
    $context.Response.ContentType = if ($types[$ext]) { $types[$ext] } else { "application/octet-stream" }
    $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
  } else {
    $msg = [System.Text.Encoding]::UTF8.GetBytes("404 No encontrado")
    $context.Response.StatusCode = 404
    $context.Response.OutputStream.Write($msg, 0, $msg.Length)
  }
  $context.Response.Close()
}
