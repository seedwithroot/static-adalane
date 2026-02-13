# Content Management Guide

## How to Update Site Content

All website content is managed through a single JSON file for easy updates.

### Location
**File**: `src/content.json`

### Workflow

1. **Edit Content**
   - Open `src/content.json`
   - Edit any text, add/remove services, testimonials, etc.
   - Save the file

2. **Preview Changes**
   - Dev server auto-reloads
   - View at http://localhost:4321

3. **Deploy**
   ```bash
   npm run build adalane
   npm run deploy adalane
   ```

### Content Structure

#### Hero Section
```json
{
  "hero": {
    "badge": "Your announcement",
    "headline": "YOUR HEADLINE\nNEXT LINE",
    "subtitle": "Your tagline",
    "ctaPrimary": "Button text",
    "ctaSecondary": "Secondary button"
  }
}
```

#### Services
```json
{
  "services": [
    {
      "title": "Service Name",
      "description": "Service description",
      "icon": "🎯"
    }
  ]
}
```
**Icons**: Use emoji or these alternatives:
- 🌐 🎯 📊 ✍️ 🔍 💡 ⚡ 🎨 🔒 🌍 🔌 💬

#### Testimonials
```json
{
  "testimonials": [
    {
      "text": "Quote text",
      "author": "Full Name",
      "handle": "@username",
      "role": "Job Title"
    }
  ]
}
```

#### CTA Section
```json
{
  "cta": {
    "headline": "Main headline",
    "subtitle": "Supporting text",
    "buttonText": "CTA button",
    "linkText": "Link text"
  }
}
```

### Tips

- **Line breaks in headlines**: Use `\n` for new lines
- **Add services**: Just add another object to the `services` array
- **Remove sections**: Delete unwanted items from arrays
- **Test locally**: Always preview before deploying
- **Valid JSON**: Use a JSON validator if unsure (jsonlint.com)

### Alternative: CSV to JSON Converter

If you prefer working in Excel/CSV:

1. Export your CSV
2. Use this command to convert:
   ```bash
   node manager/csv-to-json.js your-file.csv
   ```
3. Review and copy to `content.json`

### Need Help?

- **JSON syntax error?** Check for missing commas, quotes
- **Changes not showing?** Restart dev server: `npm run dev adalane`
- **Broken layout?** Check the JSON structure matches examples above
