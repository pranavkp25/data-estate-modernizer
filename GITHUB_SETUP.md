# GitHub Setup Guide

## Prerequisites

1. **Install Git**:
   - Download from: https://git-scm.com/download/win
   - Run the installer with default settings
   - Restart your terminal after installation

2. **Create GitHub Account** (if you don't have one):
   - Go to https://github.com
   - Sign up for a free account

## Step-by-Step Instructions

### 1. Install Git (if not already installed)

Download and install Git from https://git-scm.com/download/win

### 2. Configure Git (First Time Only)

Open a new terminal and run:

```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

### 3. Initialize Git Repository

Navigate to your project directory:

```bash
cd C:\Users\PRANAVKP\Desktop\data-estate-modernizer
git init
```

### 4. Add All Files

```bash
git add .
```

### 5. Create Initial Commit

```bash
git commit -m "Initial commit: Data Estate Modernizer application"
```

### 6. Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `data-estate-modernizer`
3. Description: "AI-powered data estate modernization tool using IBM Bob"
4. Choose Public or Private
5. **DO NOT** initialize with README, .gitignore, or license (we already have these)
6. Click "Create repository"

### 7. Link Local Repository to GitHub

GitHub will show you commands. Use these (replace YOUR_USERNAME):

```bash
git remote add origin https://github.com/YOUR_USERNAME/data-estate-modernizer.git
git branch -M main
git push -u origin main
```

### 8. Verify

Go to your GitHub repository URL to see your code!

## Important Notes

### Environment Variables

The `.env` file is NOT pushed to GitHub (it's in .gitignore). 

**Before deploying**, you need to:
1. Copy `server/.env.example` to `server/.env`
2. Add your actual IBM Bob API key
3. Never commit the `.env` file

### Future Updates

After making changes:

```bash
git add .
git commit -m "Description of changes"
git push
```

## Troubleshooting

### "git is not recognized"
- Git is not installed or not in PATH
- Install Git and restart terminal

### Authentication Issues
- GitHub now requires Personal Access Token (PAT) instead of password
- Create PAT at: https://github.com/settings/tokens
- Use PAT as password when pushing

### Permission Denied
- Check if you're the repository owner
- Verify your GitHub credentials

## Repository Structure

```
data-estate-modernizer/
├── public/              # Static files
├── src/                 # React source code
│   ├── App.js          # Main component
│   ├── App.css         # Styles
│   └── index.js        # Entry point
├── server/             # Backend proxy
│   ├── server.js       # Express server
│   ├── package.json    # Backend dependencies
│   └── .env.example    # Environment template
├── package.json        # Frontend dependencies
├── README.md          # Project documentation
├── SETUP.md           # Setup instructions
└── .gitignore         # Git ignore rules
```

## What Gets Pushed to GitHub

✅ Source code (src/, public/, server/)
✅ Configuration files (package.json, etc.)
✅ Documentation (README.md, SETUP.md)
✅ .gitignore and .env.example

❌ node_modules/ (dependencies)
❌ .env (secrets)
❌ build/ (compiled code)
❌ .vscode/ (editor settings)

## Next Steps After Pushing

1. Add a nice README with screenshots
2. Add GitHub Actions for CI/CD (optional)
3. Deploy to hosting service (Vercel, Netlify, etc.)
4. Share the repository link!