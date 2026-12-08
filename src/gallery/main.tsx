import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import '../styles/global.css'
import './styles/sanctuary.css'

const root = document.getElementById('root')
if (!root) throw new Error('Creative Lab: #root element missing')

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
