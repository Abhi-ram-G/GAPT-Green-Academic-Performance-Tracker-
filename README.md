<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1x_K8ZB-UCvqORTREQcoGo7FuXKQpXdYx

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
   `npm install -D tailwindcss @tailwindcss/postcss autoprefixer postcss`
   `npm install -D vite typescript @vitejs/plugin-react @types/react @types/react-dom`
   `npm install react react-dom react-router-dom recharts @google/genai`

   `npm install react react-dom react-router-dom recharts @google/genai && npm install -D vite @vitejs/plugin-react typescript tailwindcss postcss autoprefixer @types/react @types/react-dom`

   `npx tailwindcss init -p`
2. Set the `VITE_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
