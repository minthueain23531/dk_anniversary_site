@echo off
setlocal
pushd "%~dp0" || exit /b 1
powershell.exe -NoProfile -Command "& { $ErrorActionPreference='Stop'; $photos=@(foreach($year in (Get-ChildItem -LiteralPath images -Directory | Where-Object { $_.Name -match '^[0-9]{4}$' } | Sort-Object Name)){ foreach($photo in (Get-ChildItem -LiteralPath $year.FullName -File | Where-Object { $_.Extension -match '^\.(jpg|jpeg|png|webp|gif|avif)$' } | Sort-Object @{Expression={[regex]::Replace($_.Name,'[0-9]+',{param($m) $m.Value.PadLeft(20,'0')})}},Name)){[pscustomobject]@{year=$year.Name; file=$photo.Name}} }); $json=ConvertTo-Json -InputObject $photos -Compress; [IO.File]::WriteAllText((Join-Path $PWD 'photos.js'),('window.albumPhotos = '+$json+';'),[Text.UTF8Encoding]::new($false)); Write-Host ('Memory Book updated: '+$photos.Count+' photos. Refresh the website.') }"
if errorlevel 1 (
 echo Could not update the album. Check the images folder.
 pause
 popd
 exit /b 1
)
popd
if not "%~1"=="quiet" pause
