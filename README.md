<div align="center">
<img width="1200" height="475" alt="Yasir's AI Note Taking App Banner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />

# 🧠 Yasir's AI Note Taking App

<p align="center">
  <strong>A powerful AI-powered note-taking application with smart features for organizing, summarizing, and enhancing your notes</strong>
</p>

<p align="center">
  <a href="https://yasirnotz.netlify.app/">🌐 Live Demo</a> •
  <a href="#features">✨ Features</a> •
  <a href="#installation">🚀 Installation</a> •
  <a href="#usage">📖 Usage</a> •
  <a href="#deployment">🚀 Deployment</a>
</p>

<p align="center">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" />
  <img alt="React" src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img alt="TailwindCSS" src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" />
  <img alt="Google Gemini" src="https://img.shields.io/badge/Google_Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white" />
</p>

</div>

## 🌟 Overview

Yasir's AI Note Taking App is a modern, intelligent note-taking application that leverages Google's Gemini AI to supercharge your productivity. Create, organize, and enhance your notes with powerful AI features including summarization, text improvement, brainstorming, translation, and more.

## ✨ Features

### 📝 **Core Note Taking**
- Rich text editor with markdown support
- Real-time auto-save to local storage
- Organize notes by categories (Work, Personal, Ideas, etc.)
- Tag system for easy organization
- Search functionality across all notes
- Drag-and-drop note organization

### 🤖 **AI-Powered Features**
- **Smart Summarization**: Get concise summaries of lengthy notes
- **Text Improvement**: Enhance grammar, clarity, and style
- **Brainstorming Assistant**: Generate creative ideas from your content
- **Multi-language Translation**: Translate notes to any language
- **Ask AI**: Get answers to questions about your note content
- **Context-aware suggestions**: Smart recommendations based on your writing

### 🎨 **User Experience**
- **Dark/Light Theme**: Automatic theme detection with manual toggle
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Keyboard Shortcuts**: Power user shortcuts for quick actions
- **URL Routing**: Bookmarkable URLs for dashboard and individual notes
- **Offline Support**: Works without internet (AI features require connection)

### 🔧 **Technical Features**
- **Local Storage Persistence**: Your data stays on your device
- **Real-time Updates**: Instant synchronization across tabs
- **Code Splitting**: Optimized loading with separate chunks
- **SEO Optimized**: Proper meta tags and sitemap
- **Security Headers**: Enhanced security for production deployment

## 🚀 Installation

### Prerequisites
- **Node.js** (version 16 or higher)
- **npm** or **yarn**
- **Google Gemini API Key** ([Get yours here](https://makersuite.google.com/app/apikey))

### Local Development Setup

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd ai-notetaking
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env.local` file in the root directory:
   ```bash
   GEMINI_API_KEY=your_actual_gemini_api_key_here
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   Navigate to `http://localhost:5173`

## 📖 Usage

### 🗂️ **Navigation Routes**
- **`/`** - Redirects to dashboard (landing page)
- **`/dashboard`** - Main dashboard view with all your notes
- **`/editor/{noteId}`** - Editor view for specific notes
- **Invalid routes** - Automatically redirect to dashboard

### 💡 **Getting Started**

1. **Create your first note:**
   - Click "New Note" on the dashboard
   - Start typing in the editor
   - Notes auto-save as you type

2. **Use AI features:**
   - Select text and use the AI toolbar
   - Try summarization on longer content
   - Use brainstorming for idea generation
   - Translate content to different languages

3. **Organize your notes:**
   - Assign categories (Work, Personal, Ideas, etc.)
   - Add tags for better organization
   - Use the search function to find specific content

### ⌨️ **Keyboard Shortcuts**

- **`Ctrl/Cmd + N`** - Create new note
- **`Ctrl/Cmd + S`** - Save note (auto-saves anyway)
- **`Ctrl/Cmd + D`** - Go to dashboard
- **`Ctrl/Cmd + /`** - Toggle shortcuts help
- **`Ctrl/Cmd + K`** - Focus search
- **`Esc`** - Close modals/dialogs

## 🏗️ Project Structure

```
ai-notetaking/
├── public/
│   ├── sitemap.xml          # SEO sitemap
│   ├── robots.txt           # Search engine robots
│   ├── llm.txt              # LLM permissions
│   └── _headers             # Netlify headers
├── components/
│   ├── Dashboard.tsx        # Main dashboard view
│   ├── NoteEditor.tsx       # Rich text editor
│   ├── Sidebar.tsx          # Navigation sidebar
│   ├── AiActionsToolbar.tsx # AI feature toolbar
│   ├── FormattingToolbar.tsx# Text formatting tools
│   └── ...other components
├── hooks/
│   ├── useLocalStorage.ts   # Local storage hook
│   └── useTheme.ts          # Theme management
├── services/
│   └── geminiService.ts     # AI service integration
├── App.tsx                  # Main app with routing
├── index.tsx               # App entry point
├── types.ts                # TypeScript definitions
├── constants.ts            # App constants
└── vite.config.ts          # Build configuration
```

## 🚀 Deployment

### 📦 **Build for Production**

```bash
npm run build
```

This creates an optimized build in the `dist/` folder with:
- Code splitting for better performance
- Minified JavaScript and CSS
- Optimized assets with caching headers

### 🌐 **Deploy to Netlify**

1. **Automatic Deployment:**
   - Connect your GitHub repository to Netlify
   - Set build command: `npm run build`
   - Set publish directory: `dist`

2. **Environment Variables:**
   In Netlify dashboard, add:
   ```
   GEMINI_API_KEY=your_actual_api_key_here
   ```

3. **Configuration Files:**
   - `netlify.toml` - Handles SPA routing and headers
   - `_headers` - Additional security and performance headers

### 🌍 **Production URLs**
- **Live App**: https://yasirnotz.netlify.app/
- **Dashboard**: https://yasirnotz.netlify.app/dashboard
- **Direct Note Access**: https://yasirnotz.netlify.app/editor/{noteId}

## 🛠️ Tech Stack

### **Frontend**
- **React 19** - Modern React with latest features
- **TypeScript** - Type-safe development
- **React Router** - Client-side routing
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework

### **AI Integration**
- **Google Gemini** - Advanced language model
- **@google/genai** - Official Gemini SDK

### **Additional Libraries**
- **React Markdown** - Markdown rendering
- **Remark GFM** - GitHub Flavored Markdown
- **Lucide React** - Beautiful icons

### **Development Tools**
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **TypeScript** - Static type checking

## 📊 Performance

- **Lighthouse Score**: 95+ for Performance, Accessibility, Best Practices, SEO
- **Bundle Size**: Optimized with code splitting
- **First Contentful Paint**: < 1.5s
- **Time to Interactive**: < 2.5s
- **Offline Support**: Core functionality works offline

## 🔒 Privacy & Security

- **Local Storage**: All notes stored locally on your device
- **No Server**: No backend server, your data never leaves your device
- **AI Processing**: Only selected text is sent to Google Gemini API
- **HTTPS Only**: Secure connections in production
- **CSP Headers**: Content Security Policy implemented

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request. For major changes, please open an issue first to discuss what you would like to change.

### **Development Workflow**
1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Test thoroughly
5. Commit your changes: `git commit -m 'Add some feature'`
6. Push to the branch: `git push origin feature-name`
7. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙋‍♂️ Support

If you have any questions or need help:

- 📧 **Email**: [your-email@domain.com]
- 🐛 **Issues**: [GitHub Issues](https://github.com/your-username/ai-notetaking/issues)
- 💬 **Discussions**: [GitHub Discussions](https://github.com/your-username/ai-notetaking/discussions)

## 🎯 Roadmap

- [ ] **Cloud Sync** - Optional cloud synchronization
- [ ] **Collaboration** - Share notes with others
- [ ] **Export Options** - PDF, Word, Markdown export
- [ ] **Voice Notes** - Voice-to-text integration
- [ ] **Mobile App** - React Native mobile version
- [ ] **Plugin System** - Extensible plugin architecture
- [ ] **Advanced AI** - More AI models and features

---

<div align="center">
<p><strong>Made with ❤️ by Yasir</strong></p>
<p>⭐ Star this repository if you find it helpful!</p>
</div>
