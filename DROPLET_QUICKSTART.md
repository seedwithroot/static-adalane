# Droplet Deployment - Quick Reference

## Complete Droplet Deployment (First Time)

### 1. Configure Environment
```powershell
# Copy .env.example to .env
Copy-Item .env.example .env

# Edit .env with your droplet details:
# DROPLET_HOST=123.45.67.89
# DROPLET_USER=root
# DROPLET_SSH_KEY=C:\Users\YourName\.ssh\id_rsa
```

### 2. Build & Deploy
```powershell
# Build site with Docker
npm run build adalane

# Generate markdown versions for AI agents
npm run markdown adalane

# Deploy to droplet (syncs files + nginx config)
npm run deploy:droplet adalane
```

### 3. Configure SSL (on droplet)
```bash
ssh root@YOUR_DROPLET_IP
sudo certbot --nginx -d adalane.com -d www.adalane.com
```

## Regular Deployments (After Setup)

```powershell
npm run build adalane
npm run markdown adalane
npm run deploy:droplet adalane
```

Done! Site updates are live in ~60 seconds.

## Testing Content Negotiation

```bash
# HTML version
curl https://www.adalane.com/agents

# Markdown version (for AI agents)
curl -H "Accept: text/markdown" https://www.adalane.com/agents
```

## Viewing Logs

```bash
# SSH into droplet
ssh root@YOUR_DROPLET_IP

# Real-time log monitoring
sudo tail -f /var/log/nginx/adalane-access.log

# Count markdown requests
sudo grep "text/markdown" /var/log/nginx/adalane-access.log | wc -l

# Count HTML requests
sudo grep "text/html" /var/log/nginx/adalane-access.log | wc -l
```

## File Structure

### Local Development
```
d:\astro\adalane.com\
├── sites/adalane/
│   ├── src/          ← Your Astro source files
│   └── dist/         ← Built files (HTML + MD)
├── nginx/
│   └── adalane.conf  ← nginx configuration
└── manager/
    ├── build.js
    ├── generate-markdown.js
    └── deploy-droplet.js
```

### On Droplet
```
/var/www/adalane/
├── index.html
├── index.md          ← Served when Accept: text/markdown
├── agents/
│   ├── index.html
│   └── index.md
└── _astro/           ← CSS, JS, images

/etc/nginx/sites-available/
└── adalane           ← nginx config

/var/log/nginx/
├── adalane-access.log
└── adalane-error.log
```

## How Content Negotiation Works

nginx checks the `Accept` header:

```nginx
# User requests with Accept: text/markdown
→ nginx serves agents/index.md

# User requests with Accept: text/html (or no header)
→ nginx serves agents/index.html
```

Both versions logged with full details:
```
IP - [timestamp] "GET /agents HTTP/1.1" 200 Accept:"text/markdown" Time:0.012
```

## nginx Configuration

The [nginx/adalane.conf](nginx/adalane.conf) file includes:
- ✅ Content negotiation (HTML vs Markdown)
- ✅ Detailed access logging with Accept header
- ✅ Static asset caching (1 year)
- ✅ Gzip compression for HTML/CSS/JS/Markdown
- ✅ Security headers
- ✅ SSL configuration (added by certbot)

## Cost

- **DO Droplet**: $6/month (1GB RAM, 25GB SSD)
- **SSL**: Free (Let's Encrypt)
- **Hosting unlimited sites**: Same $6/month

## Troubleshooting

### Can't connect to droplet
```powershell
# Test SSH connection
ssh -i "C:\Users\YourName\.ssh\id_rsa" root@YOUR_DROPLET_IP
```

### nginx config error
```bash
# Test config
ssh root@YOUR_DROPLET_IP "nginx -t"

# View error log
ssh root@YOUR_DROPLET_IP "tail /var/log/nginx/error.log"
```

### Site not serving markdown
```bash
# Check if .md files exist
ssh root@YOUR_DROPLET_IP "ls -la /var/www/adalane/"

# Verify nginx config
ssh root@YOUR_DROPLET_IP "cat /etc/nginx/sites-available/adalane"
```

### Need to redeploy nginx config only
```powershell
# Just run deploy again, it updates everything
npm run deploy:droplet adalane
```

---

**Full Documentation**: [DEPLOYMENT_DROPLET.md](DEPLOYMENT_DROPLET.md)
