$ErrorActionPreference = "SilentlyContinue"

Write-Host "Testing Auth Rate Limiting (Expecting 5 successes, then Error 429)"
for ($i = 1; $i -le 7; $i++) {
    try {
        $regRes = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/register" -Method Post -ContentType "application/json" -Body "{`"email`":`"limit$i@example.com`",`"password`":`"password123`"}"
        Write-Host "  Attempt $i -> Success! User registered."
    }
    catch {
        Write-Host "  Attempt $i -> Blocked! HTTP Status: $($_.Exception.Response.StatusCode.value__)"
    }
}
