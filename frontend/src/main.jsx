import React from "react"
import ReactDOM from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import axios from "axios"

import App from "./App.jsx"
import "./index.css"

// API configuration.
axios.defaults.baseURL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"

// Send cookies with API requests.
axios.defaults.withCredentials = true

// Prevent caching of authentication responses at the browser level
// through request configuration where supported by the server.
axios.defaults.headers.common["Accept"] = "application/json"

const rootElement = document.getElementById("root")

if (!rootElement) {
  throw new Error("Root element was not found.")
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
