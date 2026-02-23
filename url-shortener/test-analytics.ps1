$ErrorActionPreference = "Stop"

Write-Host "1. Registering Analytics User..."
$rand = Get-Random
$email = "analytics$rand@example.com"
$regRes = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/register" -Method Post -ContentType "application/json" -Body "{`"email`":`"$email`",`"password`":`"password123`"}"
$jwt = (Invoke-RestMethod -Uri "http://localhost:8080/api/v1/login" -Method Post -ContentType "application/json" -Body "{`"email`":`"$email`",`"password`":`"password123`"}").token

Write-Host "2. Creating a Short URL..."
$headers = @{ "Authorization" = "Bearer $jwt" }
$urlRes = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/urls" -Method Post -Headers $headers -ContentType "application/json" -Body "{`"original_url`":`"https://news.ycombinator.com`"}"
$hash = $urlRes.hash
Write-Host "  -> Hash is: $hash"

Write-Host "3. Simulating 50 Clicks..."
for ($i = 1; $i -le 50; $i++) {
    try {
        # Using Stop action to catch the 302 redirect error
        Invoke-WebRequest -Uri "http://localhost:8081/$hash" -Method Get -MaximumRedirection 0 -ErrorAction Stop > $null
    }
    catch {
        # Expected behavior for 302 Found
    }
}
Write-Host "  -> Done! Waiting 4 seconds for Background Worker to flush..."
Start-Sleep -Seconds 4

Write-Host "4. Fetching Analytics Dashboard Data using curl..."
$out = curl.exe -s -i -X GET "http://localhost:8080/api/v1/urls/$hash/analytics" -H "Authorization: Bearer $jwt"
Write-Host $out

Write-Host "`nTest Complete!"
