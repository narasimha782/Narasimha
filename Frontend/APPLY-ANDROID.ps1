$ErrorActionPreference = 'Stop'
$target = 'android/app/src/main/java/com/mintx/worktrack'
if (!(Test-Path $target)) { throw 'Android project missing or package differs. Run npx cap add android or check package.' }
$main = Join-Path $target 'MainActivity.java'
if (!(Test-Path "$main.bak")) { Copy-Item $main "$main.bak" }
Copy-Item android-patch/NativeBack.java,android-patch/ReportFiles.java $target -Force
$content = Get-Content $main -Raw
if ($content -notmatch 'registerPlugin\(NativeBack.class\)') {
 if ($content -match 'super\.onCreate\(savedInstanceState\);') { $content = $content.Replace('super.onCreate(savedInstanceState);','registerPlugin(NativeBack.class); registerPlugin(ReportFiles.class); super.onCreate(savedInstanceState);'); Set-Content $main $content }
 elseif ($content -match 'class MainActivity extends BridgeActivity\s*\{\s*\}') { Copy-Item android-patch/MainActivity.java $main -Force }
 else { throw 'Custom MainActivity: manually register both plugins before super.onCreate.' }
}
