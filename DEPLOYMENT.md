# Deploying Adalane.com to Digital Ocean

## Prerequisites Checklist

- [ ] Digital Ocean account
- [ ] Domain name (adalane.com)
- [ ] AWS CLI installed (for Spaces deployment)

## Step 1: Set Up Digital Ocean Spaces

### 1.1 Create a Space (Bucket)

1. Log into Digital Ocean: https://cloud.digitalocean.com/
2. Navigate to **Spaces** in the left sidebar
3. Click **Create Space**
4. Configure:
   - **Datacenter Region**: Choose closest to your users (e.g., NYC3, SFO3)
   - **Enable CDN**: ✅ Yes (important for custom domains)
   - **Space Name**: Choose a name (e.g., `adalane-sites`)
   - **File Listing**: Choose "Private" or "Public" (recommend Private with CDN)
5. Click **Create Space**

### 1.2 Generate API Keys

1. Go to **API** → **Spaces access keys** (or **Tokens**)
2. Click **Generate New Key**
3. Name it: `adalane-deployment`
4. Save both:
   - **Access Key** (looks like: `DO00ABC...`)
   - **Secret Key** (looks like: `abc123...`) - Only shown once!

## Step 2: Configure Environment Variables

1. Copy the example environment file:
   ```powershell
   Copy-Item .env.example .env
   ```

2. Edit `.env` with your actual credentials:
   ```env
   # Digital Ocean Spaces Configuration
   SPACES_KEY=DO00ABC123XYZ789              # Your Access Key
   SPACES_SECRET=your_actual_secret_key     # Your Secret Key
   SPACES_BUCKET=adalane-sites              # Your Space name
   SPACES_ENDPOINT=nyc3.digitaloceanspaces.com  # Your region endpoint
   SPACES_REGION=nyc3                       # Your region code
   ```

   **Region Endpoints:**
   - NYC3: `nyc3.digitaloceanspaces.com`
   - SFO3: `sfo3.digitaloceanspaces.com`
   - AMS3: `ams3.digitaloceanspaces.com`
   - SGP1: `sgp1.digitaloceanspaces.com`

## Step 3: Install AWS CLI (if not installed)

Digital Ocean Spaces is S3-compatible, so we use AWS CLI to upload files.

### Windows:
```powershell
winget install Amazon.AWSCLI
```

Or download from: https://aws.amazon.com/cli/

### Verify installation:
```powershell
aws --version
# Should output: aws-cli/2.x.x ...
```

## Step 4: Build Your Site

Build the Astro site using Docker:

```powershell
npm run build adalane
```

This will:
- Build the site in an isolated Docker container
- Output static files to `sites/adalane/dist/`
- Take ~30-60 seconds

## Step 5: Deploy to Spaces

Deploy the built site to Digital Ocean Spaces:

```powershell
npm run deploy adalane
```

This will:
- Upload all files from `dist/` to your Space
- Set files to public-read permissions
- Delete old files that no longer exist
- Output the Spaces URL

You'll see output like:
```
✅ adalane deployed successfully!

🌐 Your site is available at:
   https://adalane-sites.nyc3.digitaloceanspaces.com/adalane/index.html

💡 Configure a custom domain in your Spaces CDN settings
```

## Step 6: Configure Custom Domain (adalane.com)

### 6.1 Enable CDN on Your Space

1. Go to your Space in Digital Ocean
2. Click the **Settings** tab
3. Find **CDN** section
4. Click **Enable CDN** (if not already enabled)
5. Copy the CDN endpoint (e.g., `adalane-sites.nyc3.cdn.digitaloceanspaces.com`)

### 6.2 Add Custom Domain to CDN

1. In your Space's **Settings**, find **Custom Domain**
2. Click **Add Domain**
3. Enter: `adalane.com`
4. Digital Ocean will provide you with:
   - A CNAME record, OR
   - An A record (IP address)

### 6.3 Configure DNS Records

**Option A: Using CNAME (Recommended if not using root domain)**
- Go to your domain registrar's DNS settings
- Add CNAME record:
  ```
  Host: www
  Points to: adalane-sites.nyc3.cdn.digitaloceanspaces.com
  TTL: 3600
  ```

**Option B: Using A Record (For root domain: adalane.com)**
- Add A record:
  ```
  Host: @
  Points to: [IP provided by Digital Ocean]
  TTL: 3600
  ```

**For both www and non-www:**
- Add both records above
- Set up a redirect in Digital Ocean or your registrar

### 6.4 SSL Certificate

1. After DNS propagates (5-60 minutes), Digital Ocean will automatically provision a free Let's Encrypt SSL certificate
2. Your site will be available at `https://adalane.com`

## Step 7: Update sites.config.json

Update the bucket name in `sites.config.json`:

```json
{
  "sites": {
    "adalane": {
      "name": "adalane",
      "domain": "adalane.com",
      "spacesPath": "adalane",
      "buildCommand": "npm run build",
      "created": "2026-02-13T18:51:43.463Z"
    }
  },
  "spaces": {
    "endpoint": "nyc3.digitaloceanspaces.com",
    "bucket": "adalane-sites",  // ← Update this
    "region": "nyc3"              // ← Update this if needed
  }
}
```

## Deployment Workflow (After Initial Setup)

Once everything is configured, deploying updates is simple:

```powershell
# Make changes to your site
# ...

# Build and deploy
npm run build adalane
npm run deploy adalane
```

Changes will be live in ~30-60 seconds after deploy completes.

## Continuous Deployment (Optional)

For automatic deployments when you push to Git:

1. **GitHub Actions**: Create `.github/workflows/deploy.yml`
2. **Add secrets** to your GitHub repo:
   - `SPACES_KEY`
   - `SPACES_SECRET`
   - `SPACES_BUCKET`
   - `SPACES_ENDPOINT`

Example workflow:
```yaml
name: Deploy to Digital Ocean Spaces

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - name: Install dependencies
        run: npm install
      
      - name: Build site
        run: npm run build adalane
        
      - name: Deploy to Spaces
        env:
          SPACES_KEY: ${{ secrets.SPACES_KEY }}
          SPACES_SECRET: ${{ secrets.SPACES_SECRET }}
          SPACES_BUCKET: ${{ secrets.SPACES_BUCKET }}
          SPACES_ENDPOINT: ${{ secrets.SPACES_ENDPOINT }}
        run: npm run deploy adalane
```

## Troubleshooting

### "AWS CLI not found"
- Install AWS CLI: `winget install Amazon.AWSCLI`
- Restart your terminal after installation

### "Missing environment variables"
- Check that `.env` file exists in project root
- Verify all required variables are set
- No quotes needed in `.env` file values

### "403 Forbidden" or "Access Denied"
- Verify API keys are correct
- Check that keys have read/write permissions
- Ensure Space File Listing is set correctly

### Custom domain not working
- Wait for DNS propagation (up to 48 hours, usually 5-60 minutes)
- Check DNS records with: `nslookup adalane.com`
- Verify CDN is enabled on your Space
- Check SSL certificate status in Space settings

### Site shows 404
- Verify files uploaded: Check Space in Digital Ocean console
- Ensure `spacesPath` in sites.config.json matches your Space folder
- Check that `index.html` exists in the deployed files

## File Structure After Deployment

Your Space will look like:
```
adalane-sites/  (Space/Bucket)
└── adalane/    (spacesPath)
    ├── index.html
    ├── agents/
    │   └── index.html
    ├── seo/
    │   └── index.html
    ├── analytics/
    │   └── index.html
    ├── strategy/
    │   └── index.html
    ├── _astro/  (CSS, JS, etc.)
    └── ...
```

Each page is accessible at:
- `https://adalane.com/` → index.html
- `https://adalane.com/agents` → agents/index.html
- `https://adalane.com/seo` → seo/index.html
- etc.

## Costs

**Digital Ocean Spaces Pricing:**
- $5/month for 250 GB storage + 1 TB outbound transfer
- Additional storage: $0.02/GB
- Additional transfer: $0.01/GB
- CDN included at no extra cost

For a typical marketing site (10-50 MB), you'll stay well within the $5/month tier.

## Next Steps

1. ✅ Complete Steps 1-7 above
2. Test your site at your custom domain
3. Set up monitoring (optional):
   - Digital Ocean Monitoring dashboard
   - Google Analytics
   - Uptime monitoring (e.g., UptimeRobot)
4. Configure caching headers (optional) for better performance
5. Consider adding a GitHub Actions workflow for CI/CD

## Support Resources

- **Digital Ocean Spaces Docs**: https://docs.digitalocean.com/products/spaces/
- **Custom Domain Setup**: https://docs.digitalocean.com/products/spaces/how-to/customize-cdn-endpoint/
- **AWS CLI for Spaces**: https://docs.digitalocean.com/products/spaces/reference/s3cmd/

---

**Need help?** Check the Digital Ocean documentation or reach out to their support team.
