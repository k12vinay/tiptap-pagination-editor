# Quick Setup Guide

## Installation Steps

1. **Ensure you have Node.js 18+ installed**
   ```bash
   node --version
   ```
   If you have an older version, update it using nvm or download from nodejs.org

2. **Navigate to the project directory**
   ```bash
   cd /Users/amitkushwaha/Documents/tiptap-pagination-editor
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to http://localhost:3000

## Troubleshooting

### Node.js Version Issues
If you encounter module errors, you likely need to update Node.js:
- Use nvm: `nvm install 18 && nvm use 18`
- Or download from https://nodejs.org/

### Port Already in Use
If port 3000 is busy:
```bash
npm run dev -- -p 3001
```

### Build Issues
Clear cache and reinstall:
```bash
rm -rf node_modules .next
npm install
npm run dev
```

## Production Build

To build for production:
```bash
npm run build
npm start
```

## Tech Stack Summary

- **Next.js 14**: React framework with App Router
- **TypeScript**: Type safety
- **Tiptap**: Rich text editor (ProseMirror-based)
- **Tailwind CSS**: Utility-first CSS framework

## Key Files

- `components/PaginatedEditor.tsx`: Main editor with pagination logic
- `components/Toolbar.tsx`: Formatting toolbar
- `app/page.tsx`: Main page component
- `app/globals.css`: Global styles including page dimensions
