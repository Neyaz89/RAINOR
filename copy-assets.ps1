# Copy assets to public folder
$publicPath = "public\assets"
if (-not (Test-Path $publicPath)) {
    New-Item -ItemType Directory -Path $publicPath -Force | Out-Null
}

Copy-Item -Path "assets\*" -Destination $publicPath -Recurse -Force
Write-Host "Assets copied successfully to public folder"
