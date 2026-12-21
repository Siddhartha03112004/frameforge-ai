import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="flex flex-wrap justify-center items-center gap-6 py-12 mt-16 border-t border-white/10 text-slate-300">
      <Link className="flex gap-2 font-semibold items-center" to="/">
        <img src="/mark.svg" width="26" alt="" />
        FrameForge AI
      </Link>
      <Link to="/generate">Generator</Link>
      <Link to="/community">Sample Thumbnails</Link>
    </footer>
  );
}
