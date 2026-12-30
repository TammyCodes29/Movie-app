
---

## PROJECT 2: Movie Discovery Application

# Movie Discovery Application

Frame is a responsive movie and series discovery app built with React and TypeScript. It uses TMDB for catalog data and keeps sign-in intentionally out of scope while the UI is being reviewed.

## ✨ Features

- Discover trending movies and series, or browse by media type and genre
- Debounced cross-catalog search, sorting, and paginated results
- Save titles to a browser-local watchlist (no account required)
- View title details and play available YouTube trailers
- Responsive layouts with loading, empty, error, and retry states
- Keyboard-accessible navigation, cards, and detail dialog
- Type-safe TMDB API response handling

## 🛠️ Tech Stack

- **Frontend:** React, TypeScript, Tailwind CSS
- **API:** TMDB (The Movie Database)
- **Build Tool:** Vite
- **Deployment:** Vercel

## 🚀 Live Demo

**[View Live Application →](https://movie-app-jl.vercel.app/)**

## 📸 Screenshots

![Desktop View](https://i.imgur.com/94pHmMd.png)
![Desktop View](https://i.imgur.com/lphCMl7.png)
![Desktop View](https://i.imgur.com/L1zu9JF.png)


## 🔧 Setup & Installation

```bash
# Clone the repository
git clone https://github.com/TammyCodes29/Movie-app.git

# Navigate to project directory
cd Movie-app

# Install dependencies
npm install

# Create a .env file and add your TMDB API key
# VITE_TMDB_API_KEY=your_api_key_here

# Run development server
npm run dev

```
## Getting a TMDB API Key
1. Create a free account at TMDB
2. Navigate to Settings → API
3. Request an API key
4. Add it to your .env file

> Vite exposes `VITE_` variables in the browser bundle. For a production deployment, proxy TMDB requests through a server-side endpoint if the API credential must remain private.

Authentication is not connected yet; the current watchlist is stored in the browser and is specific to that browser.

## Key Learning Outcomes
- Integrated third-party REST APIs with React
- Implemented TypeScript interfaces for external data structures
- Built loading, empty, error, and retry states
- Created reusable component architecture
