$ErrorActionPreference = "Stop"

Write-Host "1. Register User..."
$regRes = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/register" -Method Post -ContentType "application/json" -Body '{"email":"test2@example.com","password":"password123"}'
Write-Host ($regRes | ConvertTo-Json)

Write-Host "2. Login..."
$loginRes = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/login" -Method Post -ContentType "application/json" -Body '{"email":"test2@example.com","password":"password123"}'
$token = $loginRes.token
Write-Host "Token received."

Write-Host "3. Shorten URL..."
$shortRes = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/urls" -Method Post -ContentType "application/json" -Headers @{Authorization = "Bearer $token" } -Body '{"original_url":"https://www.github.com"}'
Write-Host ($shortRes | ConvertTo-Json)
$hash = $shortRes.hash

Write-Host "4. Test Redirect ($hash)..."
$redirectRes = Invoke-WebRequest -Uri "http://localhost:8081/$hash" -MaximumRedirection 0
Write-Host "Status Code: "$redirectRes.StatusCode
Write-Host "Location Header: "$redirectRes.Headers["Location"]
