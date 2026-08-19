import React, { useState, useEffect } from 'react';
import { User, Phone, MapPin, Loader2, Save, Settings } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

const FarmerProfilePage = () => {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({
    phone: '',
    address: '',
    state: '',
    district: '',
    preferences: { sms_alerts: true, weather_alerts: true }
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/api/farmer/profile');
        if (response.data.success && response.data.data) {
          setProfile(prev => ({ ...prev, ...response.data.data }));
        }
      } catch (error) {
        console.error("Failed to fetch profile", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleToggle = (key) => {
    setProfile({
      ...profile,
      preferences: { ...profile.preferences, [key]: !profile.preferences[key] }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const response = await api.post('/api/farmer/profile', profile);
      if (response.data.success) {
        toast.success("Profile updated successfully!");
      }
    } catch (error) {
      toast.error("Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="animate-spin text-primary" size={40} /></div>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-black text-white tracking-tight">Farmer Profile</h1>
        <p className="text-[#bbcabf] mt-1">Manage your personal details and alert preferences.</p>
      </div>

      <div className="bg-[#1b1c1e] border border-white/10 rounded-3xl overflow-hidden">
        <div className="h-32 bg-primary/20 relative">
           <div className="absolute -bottom-12 left-8 w-24 h-24 bg-[#0d0e10] border-4 border-[#1b1c1e] rounded-full flex items-center justify-center">
              <User size={40} className="text-primary" />
           </div>
        </div>
        <div className="pt-16 px-8 pb-8">
           <h2 className="text-2xl font-bold text-white">{user?.name}</h2>
           <p className="text-[#bbcabf]">{user?.email}</p>
           
           <form onSubmit={handleSubmit} className="mt-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                    <label className="block text-sm font-semibold text-[#bbcabf] mb-2 flex items-center gap-2"><Phone size={16}/> Phone Number</label>
                    <input type="text" name="phone" value={profile.phone} onChange={handleChange} className="w-full bg-[#0d0e10] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 transition-colors" placeholder="e.g. +91 9876543210" />
                 </div>
                 <div>
                    <label className="block text-sm font-semibold text-[#bbcabf] mb-2 flex items-center gap-2"><MapPin size={16}/> Primary Address</label>
                    <input type="text" name="address" value={profile.address} onChange={handleChange} className="w-full bg-[#0d0e10] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 transition-colors" placeholder="Village, Street..." />
                 </div>
                 <div>
                    <label className="block text-sm font-semibold text-[#bbcabf] mb-2">State</label>
                    <input type="text" name="state" value={profile.state} onChange={handleChange} className="w-full bg-[#0d0e10] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 transition-colors" />
                 </div>
                 <div>
                    <label className="block text-sm font-semibold text-[#bbcabf] mb-2">District</label>
                    <input type="text" name="district" value={profile.district} onChange={handleChange} className="w-full bg-[#0d0e10] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 transition-colors" />
                 </div>
              </div>

              <div className="border-t border-white/10 pt-6 mt-8">
                 <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2"><Settings size={20} className="text-primary"/> Alert Preferences</h3>
                 <div className="space-y-4">
                    <label className="flex items-center gap-3 cursor-pointer">
                       <input type="checkbox" checked={profile.preferences.sms_alerts} onChange={() => handleToggle('sms_alerts')} className="w-5 h-5 accent-primary rounded bg-[#0d0e10] border-white/20" />
                       <span className="text-white font-medium">Receive SMS Alerts</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                       <input type="checkbox" checked={profile.preferences.weather_alerts} onChange={() => handleToggle('weather_alerts')} className="w-5 h-5 accent-primary rounded bg-[#0d0e10] border-white/20" />
                       <span className="text-white font-medium">Receive Severe Weather Warnings</span>
                    </label>
                 </div>
              </div>

              <div className="flex justify-end pt-4">
                 <button type="submit" disabled={saving} className="bg-primary hover:bg-[#3ecb90] text-[#003824] px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(78,222,163,0.3)] disabled:opacity-50">
                    {saving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                    {saving ? 'Saving...' : 'Save Profile'}
                 </button>
              </div>
           </form>
        </div>
      </div>
    </motion.div>
  );
};

export default FarmerProfilePage;
