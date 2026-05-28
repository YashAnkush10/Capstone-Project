# WMS CI/CD Deployment Guide

## Prerequisites

| Item | Description |
|------|-------------|
| **Azure Subscription** | Active subscription with contributor access |
| **Azure DevOps Organization** | Create at `https://dev.azure.com` |
| **GitHub Account** | Or Azure Repos to host the code |
| **Node.js 22+** | For Angular build |
| **.NET SDK 8.0** | For API build |
| **Azure CLI** | For infrastructure setup |

---

## Step 1 — Push Code to Azure Repos (or GitHub)

```bash
# If using Azure Repos
git remote add azure https://dev.azure.com/your-org/WMS/_git/WMS
git push azure main

# If using GitHub
git remote add origin https://github.com/your-org/WMS.git
git push -u origin main
```

---

## Step 2 — Create Variable Group in Azure DevOps

1. Go to **Azure DevOps** → **Pipelines** → **Library**
2. Click **+ Variable Group**
3. Name: `WMS-Variable-Group`
4. Add variables:

| Variable | Value | Example |
|----------|-------|---------|
| `azureSubscription` | Azure service connection name | `Azure-Prod` |
| `apiAppNameDev` | Dev API App Service name | `wms-api-dev` |
| `apiAppNameProd` | Prod API App Service name | `wms-api-prod` |
| `frontendAppNameDev` | Dev Static Web App name | `wms-frontend-dev` |
| `frontendAppNameProd` | Prod Static Web App name | `wms-frontend-prod` |

5. Click **Save**

---

## Step 3 — Create Azure Service Connection

1. Go to **Azure DevOps** → **Project Settings** → **Service Connections**
2. Click **+ New service connection** → **Azure Resource Manager**
3. Choose **Service Principal (automatic)**
4. Select your subscription and resource group
5. Name it exactly what you put in `azureSubscription` variable (e.g. `Azure-Prod`)
6. Click **Save**

---

## Step 4 — Create Pipeline

1. Go to **Pipelines** → **Create Pipeline**
2. Choose **Azure Repos Git** (or GitHub)
3. Select your repository
4. Choose **Existing Azure Pipelines YAML file**
5. Path: `WMS-Solution/WMS.DevOps/azure-pipelines.yml`
6. Click **Run**

---

## Step 5 — Set Up Azure Resources (Infrastructure)

Open **PowerShell** or **Azure Cloud Shell** and run:

```powershell
# Login
az login

# Deploy infrastructure
.\WMS-Solution\WMS.DevOps\deploy-infra.ps1 `
    -ResourceGroupName "WMS-RG" `
    -Location "eastus" `
    -ApiAppName "wms-api-prod" `
    -FrontendAppName "wms-frontend-prod"
```

This creates:
- Resource Group
- Azure SQL Database
- App Service Plan (Linux B1)
- App Service (for API)
- Static Web App (for frontend)

---

## Step 6 — Configure API App Settings

After deployment, configure these in **Azure Portal** → **App Service** → **Settings** → **Environment variables**:

| Key | Value |
|-----|-------|
| `Jwt:Key` | Your JWT secret key (long string) |
| `Jwt:Issuer` | `WMSApp` |
| `Jwt:Audience` | `WMSUsers` |
| `ConnectionStrings:DefaultConnection` | Your Azure SQL connection string |
| `ASPNETCORE_ENVIRONMENT` | `Production` |

---

## Step 7 — Update Frontend API URL

In `WMS-Solution/WMS.Frontend/src/environments/environment.prod.ts`:

```typescript
export const environment = {
  production: true,
  apiUrl: 'https://wms-api-prod.azurewebsites.net/api'
};
```

---

## Step 8 — Run the Pipeline

1. Push to `main` branch or manually trigger
2. The pipeline will:
   - Restore .NET packages
   - Build the API
   - Run unit tests
   - Build the Angular app
   - Publish artifacts
   - Deploy to Dev environment
   - (On main branch) Deploy to Production

---

## Pipeline Stages Explained

```
Build  →  Deploy to Dev  →  Deploy to Prod (main only)
```

| Stage | Trigger | What happens |
|-------|---------|-------------|
| **Build** | Any push | Compiles API, runs tests, builds Angular, publishes artifacts |
| **Deploy_Dev** | After build success | Deploys to Dev App Service + Dev Static Web App |
| **Deploy_Prod** | After Deploy_Dev + main branch only | Deploys to Prod after approval |

---

## Adding Manual Approvals (Recommended)

1. Go to **Pipelines** → **Environments**
2. Click **prod** → **Approvals and checks**
3. Add **Approvals** and select approvers (e.g. your email)
4. Now every Prod deployment requires manual approval

---

## Rolling Back

### API Rollback:
```bash
az webapp deployment slot swap --resource-group WMS-RG --name wms-api-prod --slot staging --action swap
```

### Frontend Rollback:
In Azure Portal → Static Web App → **History** → select previous version → **Promote**

---

## Monitoring

| Tool | What to monitor |
|------|----------------|
| **Azure Monitor** | API logs, errors, response times |
| **App Insights** | Performance, exceptions, traces |
| **Pipeline logs** | Build & deployment status |

---

## Architecture Diagram

```
                      [Azure Repos / GitHub]
                              |
                        [Azure Pipeline]
                        /              \
                   Build API        Build Angular
                       |                 |
                  Run Tests         npm build
                       |                 |
                  Publish .zip    Publish /dist
                       |                 |
                   Deploy to         Deploy to
                 Azure App Svc   Azure Static Web Apps
                       |                 |
                  Azure SQL DB    Serves SPA
```

---

## Quick Checklist

- [ ] Code pushed to repository
- [ ] Variable group created in Azure DevOps
- [ ] Service connection created
- [ ] Azure resources provisioned
- [ ] API app settings configured
- [ ] Frontend API URL updated
- [ ] Pipeline created and running
- [ ] Approval gates configured (prod)
