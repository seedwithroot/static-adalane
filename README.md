# Astro Site Manager

Multi-site Astro management system with Docker builds and Digital Ocean Spaces deployment.

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure Digital Ocean Spaces:**
   ```bash
   cp .env.example .env
   # Edit .env with your Spaces credentials
   ```

3. **Create your first site:**
   ```bash
   npm run new adalane
   ```

4. **Build a site:**
   ```bash
   npm run build adalane
   ```

5. **Deploy to Spaces:**
   ```bash
   npm run deploy adalane
   ```

## Commands

- `npm run new <sitename>` - Create a new Astro site
- `npm run build <sitename>` - Build a specific site with Docker
- `npm run build:all` - Build all sites
- `npm run deploy <sitename>` - Deploy a site to DO Spaces
- `npm run list` - List all sites
- `npm run dev <sitename>` - Run development server

## Structure

```
.
├── sites/              # All Astro sites
│   └── adalane/       # Example site
├── manager/           # CLI scripts
├── docker/            # Docker configurations
└── sites.config.json  # Site configurations
```

## Docker Build

Sites are built in isolated Docker containers to ensure consistency. The build process:
1. Copies site files into container
2. Installs dependencies
3. Runs Astro build
4. Outputs dist/ folder

## Deployment

Static files are uploaded to Digital Ocean Spaces with CDN. Each site gets its own folder in the bucket.
