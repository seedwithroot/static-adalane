#!/usr/bin/env node
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { dirname, join, basename } from 'path';
import { fileURLToPath } from 'url';
import { glob } from 'glob';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');

/**
 * Converts HTML to clean Markdown for AI agents
 * Following: https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents/
 */

function htmlToMarkdown(html, pageName) {
  // Remove DOCTYPE, html, head, body tags - keep only content
  let content = html
    .replace(/<!DOCTYPE[^>]*>/gi, '')
    .replace(/<html[^>]*>/gi, '')
    .replace(/<\/html>/gi, '')
    .replace(/<head[^>]*>[\s\S]*?<\/head>/gi, '')
    .replace(/<body[^>]*>/gi, '')
    .replace(/<\/body>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');

  // Convert common HTML elements to markdown
  content = content
    // Headers
    .replace(/<h1[^>]*>(.*?)<\/h1>/gi, '\n# $1\n')
    .replace(/<h2[^>]*>(.*?)<\/h2>/gi, '\n## $1\n')
    .replace(/<h3[^>]*>(.*?)<\/h3>/gi, '\n### $1\n')
    .replace(/<h4[^>]*>(.*?)<\/h4>/gi, '\n#### $1\n')
    
    // Paragraphs
    .replace(/<p[^>]*>(.*?)<\/p>/gi, '\n$1\n')
    
    // Strong/Bold
    .replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**')
    .replace(/<b[^>]*>(.*?)<\/b>/gi, '**$1**')
    
    // Emphasis/Italic
    .replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*')
    .replace(/<i[^>]*>(.*?)<\/i>/gi, '*$1*')
    
    // Links
    .replace(/<a[^>]*href=["']([^"']*)["'][^>]*>(.*?)<\/a>/gi, '[$2]($1)')
    
    // Lists
    .replace(/<ul[^>]*>/gi, '\n')
    .replace(/<\/ul>/gi, '\n')
    .replace(/<ol[^>]*>/gi, '\n')
    .replace(/<\/ol>/gi, '\n')
    .replace(/<li[^>]*>(.*?)<\/li>/gi, '- $1\n')
    
    // Divs and spans (just extract content)
    .replace(/<div[^>]*>/gi, '\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<span[^>]*>/gi, '')
    .replace(/<\/span>/gi, '')
    
    // Sections
    .replace(/<section[^>]*>/gi, '\n---\n')
    .replace(/<\/section>/gi, '\n---\n')
    
    // Remove remaining HTML tags
    .replace(/<[^>]*>/g, '')
    
    // Decode HTML entities
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    
    // Clean up whitespace
    .replace(/\n\s*\n\s*\n/g, '\n\n') // Multiple blank lines to double
    .replace(/^\s+/gm, '') // Leading whitespace
    .trim();

  // Add frontmatter
  const title = pageName.charAt(0).toUpperCase() + pageName.slice(1);
  const frontmatter = `---
title: ${title}
url: https://www.adalane.com/${pageName === 'index' ? '' : pageName}
format: markdown-for-agents
generated: ${new Date().toISOString()}
---

`;

  return frontmatter + content;
}

function generateMarkdownFiles(siteName) {
  const sitesDir = join(rootDir, 'sites');
  const siteDir = join(sitesDir, siteName);
  const distDir = join(siteDir, 'dist');

  if (!existsSync(distDir)) {
    console.error(`❌ Build output not found. Run: npm run build ${siteName}`);
    process.exit(1);
  }

  console.log(`\n📝 Generating markdown versions for ${siteName}...\n`);

  // Find all HTML files
  const htmlFiles = glob.sync('**/*.html', { 
    cwd: distDir,
    ignore: ['**/_astro/**'] // Skip asset files
  });

  let generated = 0;
  
  htmlFiles.forEach(file => {
    const htmlPath = join(distDir, file);
    const mdPath = htmlPath.replace('.html', '.md');
    
    // Read HTML
    const html = readFileSync(htmlPath, 'utf-8');
    
    // Extract page name from path
    const pageName = file === 'index.html' ? 'index' : 
                     file.replace('/index.html', '').replace('.html', '');
    
    // Convert to Markdown
    const markdown = htmlToMarkdown(html, pageName);
    
    // Create directory if needed
    const mdDir = dirname(mdPath);
    if (!existsSync(mdDir)) {
      mkdirSync(mdDir, { recursive: true });
    }
    
    // Write markdown file
    writeFileSync(mdPath, markdown, 'utf-8');
    console.log(`   ✅ ${file} → ${file.replace('.html', '.md')}`);
    generated++;
  });

  console.log(`\n✨ Generated ${generated} markdown file(s)\n`);
}

// Run if called directly
const siteName = process.argv[2];

if (!siteName) {
  console.error('❌ Usage: node generate-markdown.js <sitename>');
  process.exit(1);
}

generateMarkdownFiles(siteName);
