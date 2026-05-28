param(
    [Parameter(Mandatory = $true)]
    [string]$ResourceGroupName = "WMS-RG",

    [Parameter(Mandatory = $true)]
    [string]$Location = "eastus",

    [Parameter(Mandatory = $true)]
    [string]$ApiAppName = "wms-api",

    [Parameter(Mandatory = $true)]
    [string]$FrontendAppName = "wms-frontend",

    [string]$SqlServerName = "wms-sqlserver",
    [string]$SqlDatabaseName = "WMSDb",
    [string]$Sku = "Free"
)

# Login (uncomment for first run)
# az login

Write-Host "=== Creating Azure Infrastructure for WMS ===" -ForegroundColor Green

# 1. Create Resource Group
Write-Host "1. Creating Resource Group: $ResourceGroupName" -ForegroundColor Yellow
az group create --name $ResourceGroupName --location $Location

# 2. Create Azure SQL Server
Write-Host "2. Creating SQL Server: $SqlServerName" -ForegroundColor Yellow
$sqlAdminPassword = Read-Host "Enter SQL Admin Password" -AsSecureString
$BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($sqlAdminPassword)
$sqlPassword = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)

az sql server create `
    --name $SqlServerName `
    --resource-group $ResourceGroupName `
    --location $Location `
    --admin-user "wmsadmin" `
    --admin-password $sqlPassword

# Allow Azure services to access SQL
az sql server firewall-rule create `
    --resource-group $ResourceGroupName `
    --server $SqlServerName `
    --name "AllowAzureServices" `
    --start-ip-address "0.0.0.0" `
    --end-ip-address "0.0.0.0"

# 3. Create SQL Database
Write-Host "3. Creating SQL Database: $SqlDatabaseName" -ForegroundColor Yellow
az sql db create `
    --resource-group $ResourceGroupName `
    --server $SqlServerName `
    --name $SqlDatabaseName `
    --service-objective "S0"

# 4. Create App Service Plan
Write-Host "4. Creating App Service Plan" -ForegroundColor Yellow
az appservice plan create `
    --name "$ApiAppName-plan" `
    --resource-group $ResourceGroupName `
    --sku "B1" `
    --is-linux

# 5. Create Web App for API
Write-Host "5. Creating Web App: $ApiAppName" -ForegroundColor Yellow
az webapp create `
    --resource-group $ResourceGroupName `
    --plan "$ApiAppName-plan" `
    --name $ApiAppName `
    --runtime "DOTNET|8.0" `
    --startup-file "dotnet WMS.API.dll"

# Configure connection string
az webapp config connection-string set `
    --resource-group $ResourceGroupName `
    --name $ApiAppName `
    --settings DefaultConnection="Server=tcp:$SqlServerName.database.windows.net,1433;Database=$SqlDatabaseName;User ID=wmsadmin;Password=$sqlPassword;TrustServerCertificate=True;" `
    --connection-string-type SQLAzure

# 6. Create Azure Static Web Apps for Frontend
Write-Host "6. Creating Static Web App: $FrontendAppName" -ForegroundColor Yellow
az staticwebapp create `
    --name $FrontendAppName `
    --resource-group $ResourceGroupName `
    --location $Location `
    --sku $Sku

Write-Host "=== Infrastructure deployment complete ===" -ForegroundColor Green
Write-Host "API URL: https://$ApiAppName.azurewebsites.net" -ForegroundColor Cyan
Write-Host "Frontend URL: https://$FrontendAppName.azurewebsites.net" -ForegroundColor Cyan
