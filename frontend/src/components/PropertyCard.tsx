import { Bath, BedDouble, Heart, MapPin, Ruler } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export type Property = { id:string; title:string; price:number; city:string; locality:string; propertyType:string; listingType:'SALE'|'RENT'; bedrooms:number; bathrooms:number; area:number; areaUnit:string; images?:{imageUrl:string}[]; isFavorited?:boolean };

export default function PropertyCard({ property, onFavorite }: { property: Property; onFavorite?: () => void }) {
  const { user } = useAuth();
  const image = property.images?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80';
  const toggleFavorite = async () => {
    if (!user) { window.location.href='/login'; return; }
    if (property.isFavorited) await api.delete(`/favorites/${property.id}`); else await api.post(`/favorites/${property.id}`);
    onFavorite?.();
  };
  return <article className="card-hover overflow-hidden rounded-lg border border-slate-200 bg-white">
    <div className="relative aspect-[16/11] overflow-hidden"><img src={image} alt={property.title} className="h-full w-full object-cover"/><span className="absolute left-4 top-4 rounded bg-navy px-3 py-1 font-sans-ui text-xs font-bold text-white">For {property.listingType === 'SALE' ? 'Sale' : 'Rent'}</span><button onClick={toggleFavorite} aria-label="Toggle favourite" className="absolute right-4 top-4 rounded-full bg-white p-2 text-navy shadow"><Heart className={`h-4 w-4 ${property.isFavorited ? 'fill-gold text-gold' : ''}`} /></button></div>
    <div className="p-5"><p className="text-xl font-bold text-navy">₹ {Number(property.price).toLocaleString('en-IN')}{property.listingType === 'RENT' && <span className="text-sm text-slate-500"> / month</span>}</p><h3 className="mt-2 truncate text-lg font-bold">{property.title}</h3><p className="mt-2 flex items-center gap-1 font-sans-ui text-sm text-slate-500"><MapPin className="h-4 w-4" />{property.locality}, {property.city}</p>
      <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-4 font-sans-ui text-xs text-slate-600"><span className="flex items-center gap-1"><BedDouble className="h-4 w-4" />{property.bedrooms}</span><span className="flex items-center gap-1"><Bath className="h-4 w-4" />{property.bathrooms}</span><span className="flex items-center gap-1"><Ruler className="h-4 w-4" />{property.area} {property.areaUnit}</span></div>
      <Link to={`/properties/${property.id}`} className="mt-5 block rounded-md border border-navy px-4 py-2.5 text-center font-sans-ui text-sm font-bold text-navy hover:bg-navy hover:text-white">View Details</Link>
    </div>
  </article>;
}
