function Footer() {
return (  
    <div>
        <footer className="gym-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <img src="/gym-logo.svg" alt="Logo" className="gym-logo" />
            <div>
              <span className="brand-title">GYM SITE</span>
              <p>Train harder. Recover smarter. Live stronger.</p>
            </div>
          </div>

          <div className="footer-links">
            <h4>Quick Links</h4>
            <a href="#home">Home</a>
            <a href="#plans">Plans</a>
            <a href="#login">Membership</a>
          </div>

          <div className="footer-info">
            <h4>Visit Us</h4>
            <span>📍 245 Power St, Fit City</span>
            <span>📞 +1 (234) 567-890</span>
            <span>✉️ hello@gymsite.com</span>
          </div>
        </div>

        <div className="container footer-bottom">
          <span>© 2026 Vishal Chang project.</span>
          <div className="social-links">
            <a href="#">Instagram</a>
            <a href="#">Facebook</a>
            <a href="#">YouTube</a>
          </div>



        </div>
      </footer>

    </div>
)
}

export default Footer;