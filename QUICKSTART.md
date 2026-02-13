# 🚀 Quick Start Guide

Your multi-site Astro manager is ready! Here's how to use it:

## ✅ What's Already Set Up

- ✅ Project structure created
- ✅ Docker build system configured
- ✅ CLI management scripts installed
- ✅ First site "adalane" created in `sites/adalane`

## 🔧 Configure Digital Ocean Spaces

1. **Create .env file:**
   ```bash
   cp .env.example .env
   ```

2. **Edit .env with your Spaces credentials:**
   - Get credentials from: https://cloud.digitalocean.com/spaces
   - Update these values:
     - `SPACES_KEY` - Your Spaces access key
     - `SPACES_SECRET` - Your Spaces secret key
     - `SPACES_BUCKET` - Your bucket name
     - `SPACES_ENDPOINT` - Your region endpoint (e.g., nyc3.digitaloceanspaces.com)

## 📋 Available Commands

### Create a New Site
```bash
npm run new <sitename>
```
Example: `npm run new portfolio`

### Build a Site (using Docker)
```bash
npm run build adalane
```
Builds the site in an isolated Docker container and outputs to `sites/adalane/dist`

### Build All Sites
```bash
npm run build:all
```

### Deploy to Spaces
```bash
npm run deploy adalane
```
**Requires:** AWS CLI installed and .env configured

### Run Development Server
```bash
npm run dev adalane
```
Opens dev server at http://localhost:4321

### List All Sites
```bash
npm run list
```

## 📦 Install AWS CLI (Required for Deployment)

**Windows:**
```powershell
winget install Amazon.AWSCLI
```

Or download from: https://aws.amazon.com/cli/

**After installing, restart your terminal!**

## 🎯 Typical Workflow

1. **Edit your site:**
   - Navigate to `sites/adalane/src`
   - Edit pages, components, layouts

2. **Test locally:**
   ```bash
   npm run dev adalane
   ```

3. **Build:**
   ```bash
   npm run build adalane
   ```

4. **Deploy:**
   ```bash
   npm run deploy adalane
   ```

## 🏗️ Project Structure

```
adalane.com/
├── sites/
│   └── adalane/          # Your first site
│       ├── src/          # Edit your pages here
│       ├── public/       # Static assets
│       └── dist/         # Built files (after npm run build)
├── manager/              # CLI scripts (don't edit)
├── docker/               # Docker configs
├── sites.config.json     # Site registry
└── .env                  # Your Spaces credentials (create this!)
```

## 🌐 Custom Domains

After deploying to Spaces:
1. Go to your Spaces bucket settings
2. Enable CDN
3. Add your custom domain (e.g., adalane.com)
4. Update DNS records to point to Spaces CDN

## ❓ Troubleshooting

**Build fails:**
- Make sure Docker is running
- Check `sites/<sitename>/package.json` is valid

**Deploy fails:**
- Install AWS CLI
- Check .env file exists and has correct credentials
- Verify bucket name and endpoint are correct

**Dev server won't start:**
- Make sure port 4321 is available
- Docker must be running

## 📚 Next Steps

- Edit `sites/adalane/src/pages/index.astro` to customize your homepage
- Add more sites with `npm run new <name>`
- Learn Astro: https://docs.astro.build
