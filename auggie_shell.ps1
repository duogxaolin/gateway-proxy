Set-Location -Path 'D:\code\gateway-proxy'
$userRequest = Get-Content -Path 'D:\code\gateway-proxy\auggie_shell_user_request.txt' -Raw
$originalUserRequest = Get-Content -Path 'D:\code\gateway-proxy\auggie_shell_user_request.txt' -Raw
auggiegw fetch --auth-only
Write-Host "---
$userRequest"
$userRequest | auggie --print - --compact
Remove-Item -Path (Join-Path (Split-Path $PSCommandPath) 'auggie_shell_conversation.txt') -ErrorAction SilentlyContinue
Add-Content -Path (Join-Path (Split-Path $PSCommandPath) 'auggie_shell_conversation.txt') -Value "================================================================================`n[2026-02-03T15:15:01.706Z]`n$originalUserRequest`n"
Remove-Item $PSCommandPath -Force