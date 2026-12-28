import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import welcome from './assets/images/student-welcome.svg';
import './Styles/ComponentsStyle/Welcome.css';

export default function PopupAd() {
  const dialog = useRef(null);
  const timer = useRef(null);
  const pause = () => clearTimeout(timer.current);
  const close = () => {
    pause();
    dialog.current.close();
  };

  useEffect(() => {
    const banner = dialog.current;
    banner.showModal();
    timer.current = setTimeout(() => banner.close(), 5000);
    return () => {
      clearTimeout(timer.current);
      banner.close();
    };
  }, []);

  return (
    <dialog ref={dialog} className="tb-welcome" aria-labelledby="welcome-title"
      aria-describedby="welcome-message" onKeyDown={pause} onPointerDown={pause}
      onClick={e => { if (e.target === dialog.current) close(); }}>
      <div className="tb-welcome__banner">
        <img src={welcome} className="tb-welcome__art" alt="" width="400" height="360" />
        <button type="button" className="tb-welcome__close" aria-label="Close welcome message" onClick={close}>
          <X size={19} />
        </button>
        <div className="tb-welcome__copy">
          <h2 id="welcome-title">Welcome to<br /><span>TechBorg Learn!</span></h2>
          <p id="welcome-message">Pick a skill you’re curious about. Start with one lesson today.</p>
          <Link className="tb-welcome__link" to="/courses" onClick={close}>
            Explore courses <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </dialog>
  );
}
