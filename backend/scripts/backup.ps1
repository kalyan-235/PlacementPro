param(
  [Parameter(Mandatory = $true)]
  [string]$OutputDirectory
)

if (-not $env:MONGO_URI) {
  throw 'Set MONGO_URI before running the backup.'
}

$timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'
New-Item -ItemType Directory -Path $OutputDirectory -Force | Out-Null
$destination = Join-Path (Resolve-Path -Path $OutputDirectory) "placementpro-$timestamp"
New-Item -ItemType Directory -Path $destination -Force | Out-Null
& mongodump --uri="$env:MONGO_URI" --out="$destination"
if ($LASTEXITCODE -ne 0) {
  throw "mongodump failed with exit code $LASTEXITCODE"
}
Write-Output "Database backup saved to $destination"
