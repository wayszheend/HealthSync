export default function Navbar({ title, onToggleSidebar }) {
  const today = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button className="navbar-burger" onClick={onToggleSidebar} id="navbar-toggle">
          ☰
        </button>
        <h1 className="navbar-title">{title}</h1>
      </div>
      <div className="navbar-right">
        <span className="navbar-date">📅 {today}</span>
      </div>
    </header>
  );
}
