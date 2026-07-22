$body = @{username='admin'; password='admin@123'} | ConvertTo-Json
$login = Invoke-RestMethod -Uri 'http://localhost:8081/api/auth/login' -Method Post -ContentType 'application/json' -Body $body
$analytics = Invoke-RestMethod -Uri 'http://localhost:8081/api/admin/analytics' -Headers @{Authorization=('Bearer ' + $login.token)}
$analytics | ConvertTo-Json -Depth 5
