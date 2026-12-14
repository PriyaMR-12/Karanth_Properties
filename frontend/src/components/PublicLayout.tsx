import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Building2, Heart, LogOut, Menu, User } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const [open, setOpen] = useState(false); const { user, logout } = useAuth(); const navigate = useNavigate();
  const links = [['Home','/'],['Buy','/properties?listingType=SALE'],['Rent','/properties?listingType=RENT'],['About','/about'],['Contact','/contact']];
  return <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
    <NavLink to="/" className="flex items-center gap-3 text-navy"><Building2 className="h-8 w-8 text-gold" /><div><div className="text-xl font-bold leading-none">Karanth</div><div className="font-sans-ui text-[10px] font-bold uppercase tracking-[.28em] text-slate-500">Properties</div></div></NavLink>
    <nav className="hidden items-center gap-7 font-sans-ui text-sm font-semibold text-slate-600 md:flex">{links.map(([label,path]) => <NavLink key={path} to={path} className={({isActive}) => isActive ? 'text-navy' : 'hover:text-navy'}>{label}</NavLink>)}</nav>
    <div className="hidden items-center gap-2 md:flex">{user ? <><button onClick={() => navigate(user.role === 'SELLER' ? '/seller' : '/buyer')} className="rounded-md border border-slate-300 px-4 py-2 text-sm font-bold text-navy"><User className="mr-2 inline h-4 w-4" />Dashboard</button><button onClick={() => void logout()} className="rounded-md bg-navy px-4 py-2 text-sm font-bold text-white">Logout</button></> : <><NavLink to="/login" className="px-3 py-2 text-sm font-bold text-navy">Login</NavLink><NavLink to="/register" className="rounded-md bg-navy px-4 py-2 text-sm font-bold text-white">Register</NavLink></>}</div>
    <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu"><Menu /></button>
  </div>{open && <nav className="border-t border-slate-100 px-5 py-4 md:hidden">{links.map(([label,path]) => <NavLink key={path} onClick={() => setOpen(false)} to={path} className="block py-3 font-sans-ui text-sm font-semibold">{label}</NavLink>)}</nav>}</header>;
}

export function Footer() { return <footer className="bg-navy text-white"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4"><div><h3 className="text-2xl font-bold">Karanth Properties</h3><p className="mt-4 text-sm leading-7 text-slate-300">Thoughtful homes, trusted guidance, and property expertise for every move.</p></div><div><h4 className="font-sans-ui text-sm font-bold uppercase tracking-wider">Explore</h4><div className="mt-4 space-y-3 text-sm text-slate-300"><p>Properties for Sale</p><p>Properties for Rent</p><p>List Your Property</p></div></div><div><h4 className="font-sans-ui text-sm font-bold uppercase tracking-wider">Company</h4><div className="mt-4 space-y-3 text-sm text-slate-300"><p>About Us</p><p>Contact Us</p><p>Privacy Policy</p></div></div><div><h4 className="font-sans-ui text-sm font-bold uppercase tracking-wider">Contact</h4><p className="mt-4 text-sm text-slate-300">hello@karanthproperties.com<br/>+91 98765 43210</p></div></div><div className="border-t border-white/10 px-5 py-5 text-center text-xs text-slate-400">© 2026 Karanth Properties</div></footer>; }

export default function PublicLayout() { return <><Navbar /><main className="min-h-[70vh]"><Outlet /></main><Footer /></>; }
