$ProgressPreference='SilentlyContinue'
New-Item -ItemType Directory -Force -Path 'qa/tiles' | Out-Null
$items=Get-Content -LiteralPath (Join-Path $PSScriptRoot 'tiles.txt') | Where-Object {!(Test-Path -LiteralPath "qa/tiles/$_.pbf")}
$items | ForEach-Object -ThrottleLimit 5 -Parallel {
  if ($_ -notmatch '^\d{5}-\d{4}$') {throw 'Invalid public tile'}
  $p = $_.Replace('-','/')
  $url = "https://tiles.openfreemap.org/planet/20261227_080001_pt/14/$p.pbf"
  $out = Join-Path -Path 'qa/tiles' -ChildPath "$_.pbf"
  try {
    $resp=Invoke-WebRequest -Uri $url -TimeoutSec 13 -ErrorAction Stop
    if($resp.RawContentLength -gt 100 -and $resp.Content -is [byte[]]){[IO.File]::WriteAllBytes([IO.Path]::GetFullPath($out),$resp.Content)}
    else {Write-Output "empty $_"}
  } catch {Write-Output "$url : $($_.Exception.Message)"}
}
(Get-ChildItem -LiteralPath qa/tiles).Count
