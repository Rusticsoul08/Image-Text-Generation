# 📋 GitHub Deployment Guide

## 🚀 Quick GitHub Pages Deployment

### Step 1: Create Repository
1. Go to [GitHub.com](https://github.com) and create a new repository
2. Name it `ai-image-search` (or your preferred name)
3. Set it to **Public** (required for free GitHub Pages)
4. Don't initialize with README (we have our own files)

### Step 2: Upload Files
**Option A: GitHub Web Interface**
1. Click "uploading an existing file"
2. Drag and drop all project files:
   - `index.html`
   - `style.css`
   - `app.js`
   - `README.md`
   - `package.json`
   - `.gitignore`
   - This file (`DEPLOYMENT.md`)
3. Commit with message "Initial commit"

**Option B: Git Commands**
```bash
git clone https://github.com/yourusername/ai-image-search.git
cd ai-image-search
# Copy all project files here
git add .
git commit -m "Initial commit - AI Image Search with Gemini interface"
git push origin main
```

### Step 3: Enable GitHub Pages
1. Go to repository **Settings** tab
2. Scroll to **"Pages"** section (left sidebar)
3. Under "Source", select **"Deploy from a branch"**
4. Choose branch: **"main"** 
5. Choose folder: **"/ (root)"**
6. Click **"Save"**

### Step 4: Access Your Site
- GitHub will provide a URL like: `https://yourusername.github.io/ai-image-search`
- It may take 5-10 minutes to deploy initially
- Any future commits will auto-deploy

## 🛠️ Local Development & Testing

### Prerequisites
- Python 3.x, Node.js, or PHP (for local server)
- Modern web browser

### Start Local Server
Choose one method:

```bash
# Python 3 (recommended)
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# Node.js with serve
npx serve .

# Node.js with live-server (hot reload)
npx live-server --port=8000

# PHP built-in server
php -S localhost:8000
```

Then visit `http://localhost:8000`

## 🎯 Post-Deployment Setup

### For Repository Owner
1. Update `README.md` with your GitHub Pages URL
2. Update `package.json` with your GitHub username
3. Test all functionality on deployed site
4. Configure at least one API provider to verify it works

### For End Users
1. **Visit the deployed site**
2. **Click settings ⚙️** (gear icon in top-right)
3. **Choose API provider**:
   - **Hugging Face FLUX.1** (Recommended)
   - **Cloudflare Workers AI** (10k/day free)
   - **AI Horde** (Anonymous, no signup)
   - **DeepAI** (Fallback)
4. **Enter credentials** and save
5. **Start generating images!**

## 📝 Customization Guide

### Branding & Content
**Update Repository Info:**
```bash
# In package.json, change:
"name": "your-project-name",
"homepage": "https://yourusername.github.io/your-repo-name",
"repository": {
  "url": "https://github.com/yourusername/your-repo-name.git"
}
```

**Update README.md:**
- Add your GitHub Pages URL to live demo link
- Update author information
- Add any specific setup instructions

### Visual Customization
**Change Colors (in style.css):**
```css
:root {
  --neon-blue: #00d4ff;     /* Primary neon color */
  --neon-green: #00ff85;    /* Secondary neon */
  --neon-pink: #ff0099;     /* Accent color */
  --bg-dark: #0a0a0a;       /* Background */
}
```

**Update Branding (in index.html):**
```html
<!-- Change app title -->
<title>Your App Name - AI Image Generator</title>

<!-- Change logo text -->
<span class="logo-text">Your App Name</span>

<!-- Change main heading -->
<span class="neon-text">Your Custom Title</span>
```

### Add New API Provider
**In app.js, extend apiProviders object:**
```javascript
newprovider: {
  name: "New API Provider",
  endpoint: "https://api.newprovider.com/generate",
  headers: (token) => ({
    "Authorization": `Bearer ${token}`,
    "Content-Type": "application/json"
  }),
  body: (prompt) => JSON.stringify({ text: prompt }),
  credentials: ["token"],
  free: true,
  info: "Description of your new provider"
}
```

## 🎯 Success Checklist

### Pre-Deployment
- [ ] All files uploaded to GitHub repository
- [ ] Repository is public (for GitHub Pages)
- [ ] No sensitive data in committed files

### Post-Deployment  
- [ ] GitHub Pages enabled in repository settings
- [ ] Site accessible at GitHub Pages URL
- [ ] Settings modal opens and closes
- [ ] At least one API provider configured and tested
- [ ] Image generation works end-to-end
- [ ] Mobile responsive design verified
- [ ] All example prompts work
- [ ] Download functionality works

### Optional Enhancements
- [ ] Custom domain configured (GitHub Pages settings)
- [ ] Analytics added (Google Analytics)
- [ ] SEO meta tags optimized
- [ ] Social sharing images added
- [ ] Additional API providers integrated

## 🐛 Common Deployment Issues

### Site Shows 404 Error
- **Cause**: GitHub Pages not enabled or misconfigured
- **Solution**: 
  1. Ensure repository is public
  2. Check Pages settings (Settings → Pages)
  3. Wait 5-10 minutes for deployment
  4. Verify files are in root directory

### Settings Not Saving
- **Cause**: localStorage blocked or JavaScript errors
- **Solution**:
  1. Check browser console for errors
  2. Ensure JavaScript is enabled
  3. Test in different browser
  4. Check for HTTPS mixed content issues

### API Not Working
- **Cause**: Incorrect credentials or CORS issues
- **Solution**:
  1. Verify API credentials are correct
  2. Test credentials directly on provider website
  3. Check network tab for failed requests
  4. Try different API provider

### Images Not Loading
- **Cause**: CORS policy or API response issues
- **Solution**:
  1. Check browser console for CORS errors
  2. Verify API is returning valid image URLs
  3. Test with different image size settings
  4. Clear browser cache and try again

## 🔧 Advanced Configuration

### Custom Domain (Optional)
1. **Purchase domain** from any registrar
2. **Add CNAME file** to repository root:
   ```
   yourdomain.com
   ```
3. **Configure DNS** with your registrar:
   - Add CNAME record pointing to `yourusername.github.io`
4. **Update GitHub Pages** settings with custom domain

### Environment Variables (Local Development)
For local development with sensitive data:

1. **Create `.env.local` file** (already in .gitignore):
   ```
   HUGGINGFACE_TOKEN=hf_your_token_here
   CLOUDFLARE_ACCOUNT_ID=your_account_id
   CLOUDFLARE_TOKEN=your_token_here
   ```

2. **Load in development** (optional enhancement):
   ```javascript
   // Add to app.js for local development
   if (window.location.hostname === 'localhost') {
     // Load from environment or prompt user
   }
   ```

## 📞 Getting Help

### Documentation
- **README.md**: Complete feature and setup guide
- **In-app help**: Hover tooltips and info messages
- **API Documentation**: Links to provider docs in settings

### Support Channels
- **GitHub Issues**: Bug reports and feature requests
- **GitHub Discussions**: Questions and community help
- **API Support**: Contact respective API providers

### Community
- **Star the repository** if you find it useful
- **Fork and customize** for your needs
- **Submit pull requests** for improvements
- **Share with others** who might benefit

---

## 🎉 Congratulations!

You now have a fully functional AI image generation website deployed on GitHub Pages! 

**Next steps:**
1. Share your deployed URL with friends
2. Generate some amazing images
3. Customize the interface to match your style
4. Consider contributing back to the project

**Happy generating! 🎨✨**