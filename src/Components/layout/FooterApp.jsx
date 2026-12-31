import { useEffect, useState } from 'react'
import { CircleInfoIcon, GitHubIcon,TelegramIcon,LinkedInIcon,GmailIcon } from '../../Assets/icons/svgIcons'
import "./FooterApp.css"

export const FooterApp = () => {
  const [showDetails, setShowDetails] = useState(false)

  useEffect(() => {
    if (!showDetails) return
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setShowDetails(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [showDetails])

  return (
    <>
      <footer>
        <div className="footer-content">
          <div className="footer-main">
            <span className="footer-made-with">Made with ❤️ and ☕</span>
            <span className="footer-separator">•</span>
            <span className="footer-year">© 2025</span>
          </div>
          
          <button 
            className="footer-toggle"
            onClick={() => setShowDetails(!showDetails)}
            aria-label="Show site details and contact links"
            aria-expanded={showDetails}
          >
            {CircleInfoIcon}
          </button>
        </div>
      </footer>
      
      {showDetails && (
        <>
          <div className="footer-overlay" onClick={() => setShowDetails(false)} />
          <div
            className="footer-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="footer-modal-title"
          >
            <div className="footer-modal-header">
              <h2 id="footer-modal-title">MHP3rd Database</h2>
              <button
                type="button"
                className="footer-modal-close"
                onClick={() => setShowDetails(false)}
                aria-label="Close details"
              >
                X
              </button>
            </div>
           
            <div className="footer-modal-content">
              <div className="footer-links">
                <a href="https://github.com/johnx199x" target="_blank" rel="noopener noreferrer">
                  {GitHubIcon}
                  <span>GitHub</span>
                </a>
                <a href="mailto:jeremydev666@gmail.com">
                  {GmailIcon}
                  <span>Contact</span>
                </a>
                <a href="https://www.linkedin.com/in/jonathan-cruz-martin-741a30268/" target="_blank" rel="noopener noreferrer">
                  {LinkedInIcon}
                  <span>LinkedIn</span>
                </a>
                <a href="https://t.me/Johnx199x" target="_blank" rel="noopener noreferrer">
                  {TelegramIcon}
                  <span>Telegram</span>
                </a>
              </div>
              
              <div className="footer-info">
                <p><strong>Monster Hunter Portable 3rd Database</strong></p>
                <p>Unofficial Fan Project</p>
                <p>Made with ❤️ by John • © 2025</p>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  )
}