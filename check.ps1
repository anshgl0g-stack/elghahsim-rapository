$i = Get-Content server\index.js -Raw
$d = Get-Content server\db.js -Raw
$v = Get-Content vercel.json -Raw

Write-Host 'SESSION_SECRET:' ($i -match 'FATAL: SESSION_SECRET must be set in production')
Write-Host 'X-XSS-Protection:' ($v -match 'X-XSS-Protection')
Write-Host 'X-XSS-Protection value 0:' ($v -match 'X-XSS-Protection.*0')