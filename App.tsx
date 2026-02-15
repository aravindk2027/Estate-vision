
import React, { useState, useEffect, useRef } from 'react';
import { HashRouter, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { Property, GroundingSource } from './types';
import { INITIAL_PROPERTIES, INITIAL_OFFICE_DETAILS, INITIAL_WHATSAPP_NUMBER } from './constants';
import { PropertyCard } from './components/PropertyCard';
import { AIChat } from './components/AIChat';
import { WhatsAppButton } from './components/WhatsAppButton';
import { getMarketInsights, getNeighborhoodAnalysis } from './services/geminiService';

// --- ADMIN CREDENTIALS ---
const ADMIN_CREDENTIALS = {
  email: 'aravind@gmail.com', 
  password: 'Aravind@2005'
};

// --- Login Component ---
const LoginPage = ({ onLogin }: { onLogin: () => void }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
      localStorage.setItem('isAdminAuthenticated', 'true');
      onLogin();
    } else {
      setError('Invalid email or password.');
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="bg-blue-600 text-white p-3 rounded-2xl inline-block mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Admin Login</h2>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm font-medium border border-red-100">{error}</div>}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
            <input type="email" required className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
            <input type="password" required className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition-all">Sign In</button>
        </form>
      </div>
    </div>
  );
};

// --- Home Component ---
const HomePage = ({ properties, onSelectProperty }: { properties: Property[], onSelectProperty: (p: Property) => void }) => {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = properties.filter(p => {
    const matchesType = filter === 'All' || p.type === filter;
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase()) || p.location.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl sm:text-6xl font-extrabold text-gray-900 mb-4 tracking-tight">Find Your <span className="text-blue-600">Dream Plot</span></h1>
        <p className="text-gray-500 text-lg max-w-2xl mx-auto">Exclusive collection of prime lands and residential plots verified by AI experts.</p>
      </div>
      <div className="flex flex-col md:flex-row gap-4 mb-10 items-center justify-between">
        <div className="relative w-full md:w-96">
          <input type="text" placeholder="Search by location..." className="w-full bg-white border-0 shadow-sm rounded-xl px-12 py-4 focus:ring-2 focus:ring-blue-500 outline-none" value={search} onChange={(e) => setSearch(e.target.value)} />
          <svg className="w-5 h-5 text-gray-400 absolute left-4 top-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {['All', 'Plot', 'Land', 'Commercial'].map(t => (
            <button key={t} onClick={() => setFilter(t)} className={`px-6 py-2 rounded-xl font-semibold transition-all ${filter === t ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-gray-100'}`}>{t}</button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">{filtered.map(p => <PropertyCard key={p.id} property={p} onClick={onSelectProperty} />)}</div>
    </div>
  );
};

// --- Details Component ---
const DetailsPage = ({ property, onBack, whatsappNumber }: { property: Property, onBack: () => void, whatsappNumber: string }) => {
  const [insights, setInsights] = useState<{ text: string; sources: GroundingSource[] } | null>(null);
  const [neighborhood, setNeighborhood] = useState<{ text: string; sources: GroundingSource[] } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAI = async () => {
      setLoading(true);
      try {
        const [m, n] = await Promise.all([
          getMarketInsights(property.location), 
          getNeighborhoodAnalysis(property.coordinates.lat, property.coordinates.lng)
        ]);
        setInsights(m);
        setNeighborhood(n);
      } catch (err) { 
        console.error(err); 
      } finally { 
        setLoading(false); 
      }
    };
    fetchAI();
  }, [property]);

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${property.coordinates.lat},${property.coordinates.lng}`;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <button onClick={onBack} className="flex items-center text-gray-500 hover:text-blue-600 mb-6 transition-colors font-bold">← Back</button>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 p-4">
            <img src={property.image} alt={property.title} className="w-full h-96 object-cover rounded-2xl mb-6 shadow-sm" />
            <h1 className="text-4xl font-extrabold text-gray-900 mb-2">{property.title}</h1>
            <a href={googleMapsUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center text-lg font-medium mb-6">📍 {property.location} (Open Map)</a>
            <p className="text-gray-700 text-lg mb-8 leading-relaxed">{property.description}</p>
            <div className="h-64 rounded-2xl overflow-hidden border mb-12">
              <iframe title="Map" width="100%" height="100%" frameBorder="0" src={`https://maps.google.com/maps?q=${property.coordinates.lat},${property.coordinates.lng}&z=14&output=embed`} />
            </div>

            {/* AI Insights Section */}
            {(insights || neighborhood || loading) && (
              <div className="space-y-8 pt-8 border-t">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <div className="bg-blue-100 text-blue-600 p-2 rounded-lg">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  </div>
                  AI Location Analysis
                </h2>
                {loading ? (
                  <div className="animate-pulse space-y-4">
                    <div className="h-24 bg-gray-50 rounded-2xl"></div>
                    <div className="h-24 bg-gray-50 rounded-2xl"></div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {insights && (
                      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                        <h3 className="font-bold text-lg mb-3 text-blue-600">Market Trends</h3>
                        <p className="text-gray-600 text-sm leading-relaxed mb-4 whitespace-pre-wrap">{insights.text}</p>
                        {insights.sources.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {insights.sources.map((s, idx) => (
                              <a key={idx} href={s.uri} target="_blank" rel="noreferrer" className="text-[10px] text-blue-600 font-bold bg-white px-2 py-1 rounded border border-blue-100 hover:bg-blue-50">
                                {s.title || 'Market Source'}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                    {neighborhood && (
                      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                        <h3 className="font-bold text-lg mb-3 text-green-600">Neighborhood</h3>
                        <p className="text-gray-600 text-sm leading-relaxed mb-4 whitespace-pre-wrap">{neighborhood.text}</p>
                        {neighborhood.sources.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {neighborhood.sources.map((s, idx) => (
                              <a key={idx} href={s.uri} target="_blank" rel="noreferrer" className="text-[10px] text-green-600 font-bold bg-white px-2 py-1 rounded border border-green-100 hover:bg-green-50">
                                {s.title || 'Nearby Place'}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="space-y-8">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 sticky top-24">
            <p className="text-blue-600 text-4xl font-black mb-2">₹{property.price.toLocaleString('en-IN')}</p>
            <p className="text-gray-400 font-medium mb-8 uppercase tracking-widest text-sm">{property.area}</p>
            <hr className="mb-8" />
            <h3 className="font-bold text-gray-800 mb-4">Contact Agent</h3>
            <button onClick={() => window.open(`https://wa.me/${whatsappNumber}?text=Interested in ${property.title}`, '_blank')} className="w-full bg-green-500 text-white py-4 rounded-2xl font-bold text-lg hover:bg-green-600 shadow-lg flex items-center justify-center gap-2 transition-transform hover:scale-105">WhatsApp Us</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Admin Dashboard ---
const AdminPage = ({ 
  properties, 
  onUpdateProperties, 
  onLogout,
  officeDetails,
  whatsappNumber,
  onUpdateSettings 
}: { 
  properties: Property[], 
  onUpdateProperties: (p: Property[]) => void, 
  onLogout: () => void,
  officeDetails: any,
  whatsappNumber: string,
  onUpdateSettings: (details: any, whatsapp: string) => void
}) => {
  const [editing, setEditing] = useState<Partial<Property> | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [tempSettings, setTempSettings] = useState({ ...officeDetails, whatsappNumber });

  const handleSaveProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.id) {
      onUpdateProperties(properties.map(p => p.id === editing.id ? { ...p, ...editing } as Property : p));
    } else {
      onUpdateProperties([...properties, { ...editing, id: Math.random().toString(36).substr(2, 9), isAvailable: true } as Property]);
    }
    setEditing(null);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const { whatsappNumber, ...details } = tempSettings;
    onUpdateSettings(details, whatsappNumber);
    setShowSettings(false);
    alert("Settings updated successfully!");
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTempSettings(prev => ({ ...prev, logo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
        <div><h1 className="text-3xl font-bold text-gray-900 tracking-tight">Admin Dashboard</h1></div>
        <div className="flex gap-3">
          <button onClick={() => setShowSettings(true)} className="bg-white border-2 border-gray-200 text-gray-600 px-6 py-3 rounded-xl font-bold hover:bg-gray-50 flex items-center gap-2 transition-all">⚙️ Settings</button>
          <button onClick={() => setEditing({ title: '', price: 0, description: '', area: '', location: '', type: 'Plot', coordinates: { lat: 0, lng: 0 }, image: '' })} className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-100 flex items-center gap-2">➕ Add Property</button>
          <button onClick={onLogout} className="text-gray-400 font-bold px-4 py-3 hover:text-red-500 transition-colors">Logout</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {properties.map(p => <PropertyCard key={p.id} property={p} onClick={() => {}} isAdmin onEdit={(item) => setEditing(item)} />)}
      </div>

      {/* Property Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setEditing(null)} />
          <div className="relative bg-white rounded-[2.5rem] w-full max-w-2xl p-8 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-6">{editing.id ? 'Edit Property' : 'New Property'}</h2>
            <form onSubmit={handleSaveProperty} className="space-y-4">
              <input required className="w-full bg-gray-50 border p-4 rounded-2xl" value={editing.title} onChange={e => setEditing({...editing, title: e.target.value})} placeholder="Title" />
              <div className="grid grid-cols-2 gap-4">
                <input required type="number" className="w-full bg-gray-50 border p-4 rounded-2xl" value={editing.price} onChange={e => setEditing({...editing, price: Number(e.target.value)})} placeholder="Price (₹)" />
                <select className="w-full bg-gray-50 border p-4 rounded-2xl" value={editing.type} onChange={e => setEditing({...editing, type: e.target.value as any})}>
                  <option value="Plot">Plot</option><option value="Land">Land</option><option value="Commercial">Commercial</option>
                </select>
              </div>
              <textarea required className="w-full bg-gray-50 border p-4 rounded-2xl" rows={3} value={editing.description} onChange={e => setEditing({...editing, description: e.target.value})} placeholder="Description" />
              <input required className="w-full bg-gray-50 border p-4 rounded-2xl" value={editing.location} onChange={e => setEditing({...editing, location: e.target.value})} placeholder="Location Name" />
              <input required className="w-full bg-gray-50 border p-4 rounded-2xl" value={editing.image} onChange={e => setEditing({...editing, image: e.target.value})} placeholder="Image URL" />
              <div className="flex gap-4 pt-4">
                <button type="submit" className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-bold shadow-lg">Save Property</button>
                <button type="button" onClick={() => setEditing(null)} className="px-8 bg-gray-100 rounded-2xl font-bold">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Contact Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowSettings(false)} />
          <div className="relative bg-white rounded-[2.5rem] w-full max-w-xl p-8 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900">Branding & Contact</h2>
              <button onClick={() => setShowSettings(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <form onSubmit={handleSaveSettings} className="space-y-5">
              <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 flex flex-col items-center">
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Company Logo</label>
                <div className="relative group w-24 h-24 rounded-2xl overflow-hidden border-2 border-dashed border-gray-300 flex items-center justify-center bg-white shadow-inner mb-4">
                   {tempSettings.logo ? (
                     <img src={tempSettings.logo} alt="Logo Preview" className="w-full h-full object-contain" />
                   ) : (
                     <svg className="w-8 h-8 text-gray-300" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 12h3v8h6v-6h2v6h6v-8h3L12 2z"/></svg>
                   )}
                   <input type="file" accept="image/*" onChange={handleLogoUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                </div>
                <p className="text-[10px] text-gray-400 font-bold uppercase">Click to Upload Logo</p>
              </div>

              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-2">Company Display Name</label>
                <input required className="w-full bg-gray-50 border-gray-100 border p-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all" value={tempSettings.companyName} onChange={e => setTempSettings({...tempSettings, companyName: e.target.value})} placeholder="EstateVision AI" />
              </div>
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-2">WhatsApp Number (with country code)</label>
                <input required className="w-full bg-gray-50 border-gray-100 border p-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all" value={tempSettings.whatsappNumber} onChange={e => setTempSettings({...tempSettings, whatsappNumber: e.target.value})} placeholder="919876543210" />
              </div>
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-2">Office Address</label>
                <textarea required className="w-full bg-gray-50 border-gray-100 border p-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all" rows={2} value={tempSettings.address} onChange={e => setTempSettings({...tempSettings, address: e.target.value})} placeholder="Full address..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-2">Phone</label>
                  <input required className="w-full bg-gray-50 border-gray-100 border p-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all" value={tempSettings.phone} onChange={e => setTempSettings({...tempSettings, phone: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-2">Email</label>
                  <input required type="email" className="w-full bg-gray-50 border-gray-100 border p-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all" value={tempSettings.email} onChange={e => setTempSettings({...tempSettings, email: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-2">Office Hours</label>
                <input required className="w-full bg-gray-50 border-gray-100 border p-4 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all" value={tempSettings.officeHours} onChange={e => setTempSettings({...tempSettings, officeHours: e.target.value})} />
              </div>
              <div className="flex gap-4 pt-6">
                <button type="submit" className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all">Update Global Settings</button>
                <button type="button" onClick={() => setShowSettings(false)} className="px-8 bg-gray-100 rounded-2xl font-bold hover:bg-gray-200 transition-all">Discard</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Main App ---
const App: React.FC = () => {
  // Persistence for Properties
  const [properties, setProperties] = useState<Property[]>(() => {
    const saved = localStorage.getItem('appProperties');
    return saved ? JSON.parse(saved) : INITIAL_PROPERTIES;
  });

  // Persistence for Office Details
  const [officeDetails, setOfficeDetails] = useState(() => {
    const saved = localStorage.getItem('appOfficeDetails');
    return saved ? JSON.parse(saved) : INITIAL_OFFICE_DETAILS;
  });

  // Persistence for WhatsApp
  const [whatsappNumber, setWhatsappNumber] = useState(() => {
    const saved = localStorage.getItem('appWhatsappNumber');
    return saved || INITIAL_WHATSAPP_NUMBER;
  });

  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => localStorage.getItem('isAdminAuthenticated') === 'true');

  useEffect(() => localStorage.setItem('appProperties', JSON.stringify(properties)), [properties]);
  useEffect(() => localStorage.setItem('appOfficeDetails', JSON.stringify(officeDetails)), [officeDetails]);
  useEffect(() => localStorage.setItem('appWhatsappNumber', whatsappNumber), [whatsappNumber]);

  const handleUpdateSettings = (details: any, whatsapp: string) => {
    setOfficeDetails(details);
    setWhatsappNumber(whatsapp);
  };

  const handleLogout = () => {
    localStorage.removeItem('isAdminAuthenticated');
    setIsAdminAuthenticated(false);
  };

  // Helper to split company name for styling
  const getBranding = () => {
    const parts = officeDetails.companyName.split(' ');
    if (parts.length === 1) return { first: parts[0], last: '' };
    return { first: parts[0], last: parts.slice(1).join(' ') };
  };

  const brand = getBranding();

  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col bg-slate-50 text-gray-900">
        <nav className="bg-white/80 border-b sticky top-0 z-40 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
            <Link to="/" onClick={() => setSelectedProperty(null)} className="flex items-center gap-3 group">
              <div className="w-12 h-12 flex items-center justify-center bg-blue-600 rounded-xl overflow-hidden shadow-lg group-hover:rotate-6 transition-all duration-300 p-1">
                {officeDetails.logo ? (
                  <img src={officeDetails.logo} alt="Logo" className="w-full h-full object-contain brightness-0 invert" />
                ) : (
                  <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 12h3v8h6v-6h2v6h6v-8h3L12 2z"/></svg>
                )}
              </div>
              <span className="text-xl font-black text-gray-900 tracking-tighter uppercase">
                {brand.first}<span className="text-blue-600 ml-1">{brand.last}</span>
              </span>
            </Link>
            <div className="flex gap-4 sm:gap-8 items-center">
              <Link to="/" onClick={() => setSelectedProperty(null)} className="text-sm font-bold text-gray-600 hover:text-blue-600 transition-colors">Find Plots</Link>
              <Link to="/admin" className="bg-blue-50 text-blue-600 px-4 py-2 rounded-xl text-sm font-bold hover:bg-blue-600 hover:text-white transition-all shadow-sm">Admin Dashboard</Link>
            </div>
          </div>
        </nav>

        <main className="flex-1 pb-20">
          <Routes>
            <Route path="/" element={selectedProperty ? <DetailsPage property={selectedProperty} onBack={() => setSelectedProperty(null)} whatsappNumber={whatsappNumber} /> : <HomePage properties={properties} onSelectProperty={setSelectedProperty} />} />
            <Route path="/login" element={isAdminAuthenticated ? <Navigate to="/admin" /> : <LoginPage onLogin={() => setIsAdminAuthenticated(true)} />} />
            <Route path="/admin" element={isAdminAuthenticated ? <AdminPage properties={properties} onUpdateProperties={setProperties} onLogout={handleLogout} officeDetails={officeDetails} whatsappNumber={whatsappNumber} onUpdateSettings={handleUpdateSettings} /> : <Navigate to="/login" />} />
          </Routes>
        </main>

        <footer className="bg-gray-900 text-gray-400 py-16 px-4">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center p-1 overflow-hidden">
                  {officeDetails.logo ? (
                    <img src={officeDetails.logo} alt="Logo" className="w-full h-full object-contain brightness-0 invert" />
                  ) : (
                    <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 12h3v8h6v-6h2v6h6v-8h3L12 2z"/></svg>
                  )}
                </div>
                <h3 className="text-white font-black text-2xl uppercase tracking-tighter">{officeDetails.companyName}</h3>
              </div>
              <p className="text-sm leading-relaxed mb-6">Expert verification and AI insights for prime land investments. Trusted by thousands of investors.</p>
            </div>
            <div>
              <h4 className="text-white font-bold mb-6">Contact Us</h4>
              <ul className="space-y-4 text-sm">
                <li className="flex items-start gap-3">📍 {officeDetails.address}</li>
                <li className="flex items-center gap-3">📞 {officeDetails.phone}</li>
                <li className="flex items-center gap-3">✉️ {officeDetails.email}</li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-6">Explore</h4>
              <ul className="space-y-4 text-sm">
                <li><Link to="/" className="hover:text-blue-400">Search Properties</Link></li>
                <li><Link to="/admin" className="hover:text-blue-400">Admin Login</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-6">Office Info</h4>
              <p className="text-sm text-gray-400 leading-relaxed mb-4">{officeDetails.officeHours}</p>
              <button onClick={() => window.open(`https://wa.me/${whatsappNumber}`, '_blank')} className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-all text-sm font-bold w-full shadow-lg shadow-blue-900/40">Chat with Agent</button>
            </div>
          </div>
          <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-white/10 text-xs text-center">&copy; 2024 {officeDetails.companyName}. All rights reserved.</div>
        </footer>

        <WhatsAppButton whatsappNumber={whatsappNumber} />
        <AIChat />
      </div>
    </HashRouter>
  );
};

export default App;
