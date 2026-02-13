# Deployment Helper Script
# This script helps you quickly set up and deploy your sites

Write-Host "`n🚀 Astro Site Manager - Deployment Helper`n" -ForegroundColor Cyan

# Check if .env exists
if (-not (Test-Path ".env")) {
    Write-Host "⚠️  .env file not found!" -ForegroundColor Yellow
    Write-Host "   Creating from .env.example...`n" -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
    Write-Host "✅ Created .env file" -ForegroundColor Green
    Write-Host "`n📝 Please edit .env with your Digital Ocean Spaces credentials:" -ForegroundColor Cyan
    Write-Host "   - SPACES_KEY" -ForegroundColor White
    Write-Host "   - SPACES_SECRET" -ForegroundColor White
    Write-Host "   - SPACES_BUCKET" -ForegroundColor White
    Write-Host "   - SPACES_ENDPOINT`n" -ForegroundColor White
    
    # Open .env in default editor
    Start-Process ".env"
    exit
}

# Check if Docker is running
$dockerRunning = $false
try {
    docker ps | Out-Null
    $dockerRunning = $true
} catch {
    Write-Host "❌ Docker is not running!" -ForegroundColor Red
    Write-Host "   Please start Docker Desktop and try again.`n" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Docker is running" -ForegroundColor Green

# Check if AWS CLI is installed
$awsInstalled = $false
try {
    aws --version | Out-Null
    $awsInstalled = $true
} catch {
    Write-Host "⚠️  AWS CLI not installed (required for deployment)" -ForegroundColor Yellow
    Write-Host "   Install with: winget install Amazon.AWSCLI`n" -ForegroundColor White
}

if ($awsInstalled) {
    Write-Host "✅ AWS CLI is installed" -ForegroundColor Green
}

# List available sites
Write-Host "`n📋 Available sites:" -ForegroundColor Cyan
npm run list

# Show options
Write-Host "`n🎯 What would you like to do?`n" -ForegroundColor Cyan
Write-Host "1. Build a site (Docker)" -ForegroundColor White
Write-Host "2. Build all sites" -ForegroundColor White
Write-Host "3. Deploy a site to Spaces" -ForegroundColor White
Write-Host "4. Run dev server" -ForegroundColor White
Write-Host "5. Create new site" -ForegroundColor White
Write-Host "6. Exit`n" -ForegroundColor White

$choice = Read-Host "Enter your choice (1-6)"

switch ($choice) {
    "1" {
        $siteName = Read-Host "Enter site name to build"
        npm run build $siteName
    }
    "2" {
        npm run build:all
    }
    "3" {
        if (-not $awsInstalled) {
            Write-Host "`n❌ AWS CLI required for deployment" -ForegroundColor Red
            Write-Host "   Install with: winget install Amazon.AWSCLI`n" -ForegroundColor Yellow
            exit 1
        }
        $siteName = Read-Host "Enter site name to deploy"
        npm run deploy $siteName
    }
    "4" {
        $siteName = Read-Host "Enter site name for dev server"
        npm run dev $siteName
    }
    "5" {
        $siteName = Read-Host "Enter new site name"
        npm run new $siteName
    }
    "6" {
        Write-Host "`n👋 Goodbye!`n" -ForegroundColor Cyan
        exit
    }
    default {
        Write-Host "`n❌ Invalid choice`n" -ForegroundColor Red
        exit 1
    }
}
