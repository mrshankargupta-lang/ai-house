param(
    [ValidateSet("tree","check","build","test","all","clean")]
    [string]$Action="tree"
)

$ErrorActionPreference="Stop"
$Root=Split-Path -Parent $PSScriptRoot

function Tree {
    Get-ChildItem $Root -Recurse -File |
        Where-Object {$_.FullName -notmatch "\\\.git\\"} |
        ForEach-Object {
            $_.FullName.Substring($Root.Length+1)
        }
}

function Check {
    Write-Host "PowerShell $($PSVersionTable.PSVersion)"
    foreach($x in @("git","cmake","gcc","clang")){
        $c=Get-Command $x -ErrorAction SilentlyContinue
        if($c){Write-Host "[OK] $x -> $($c.Source)"}
        else{Write-Host "[--] $x not found"}
    }
}

function Build {
    if(-not (Get-Command cmake -ErrorAction SilentlyContinue)){
        Write-Warning "CMake is not installed."
        return
    }

    cmake -S $Root -B "$Root\build"
    cmake --build "$Root\build" --config Release
}

function Test {
    if(Test-Path "$Root\build"){
        ctest --test-dir "$Root\build" --output-on-failure
    }
}

function Clean {
    Remove-Item "$Root\build" -Recurse -Force -ErrorAction SilentlyContinue
}

switch($Action){
    "tree"  {Tree}
    "check" {Check}
    "build" {Build}
    "test"  {Test}
    "clean" {Clean}
    "all"   {Tree;Check;Build;Test}
}
