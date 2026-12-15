'use client';

import React, { useState } from 'react';
import { Phone, Mail, MapPin, Send, MessageSquare, CheckCircle2 } from 'lucide-react';
import { ProfileInfo, SiteSettings } from '@/lib/types';
import Toast, { ToastMessage } from '@/components/ui/Toast';

interface ContactSectionProps {
  profile?: ProfileInfo;
  settings?: SiteSettings;
}

const projectTypes = [
  'Video Editing',
  'VFX & Visual Effects',
  'Graphic Design',
  'Videography',
  'Motion Graphics',
  'Commercial',
  'Social Media Content',
  'Other',
];

const budgetRanges = [
  'Under $1,000',
  '$1,000 - $3,000',
  '$3,000 - $5,000',
  '$5,000+',
];

export default function ContactSection({ profile, settings }: ContactSectionProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    projectType: 'Video Editing',
    budget: '$1,000 - $3,000',
    message: '',
  });

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = (type: ToastMessage['type'], message: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  const phoneNum = profile?.phone || '+91 91881 28454';
  const cleanPhone = phoneNum.replace(/[^0-9+]/g, '');
  const emailAddr = profile?.email || 'Mhdfari015@gmail.com';
  const locationStr = profile?.location || 'Palakkad, Ellapully, Kerala 678622';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setSubmitted(true);
        pushToast('success', 'Your project inquiry has been sent! Faris will reply shortly.');
        setFormData({
          name: '',
          email: '',
          phone: '',
          projectType: 'Video Editing',
          budget: '$1,000 - $3,000',
          message: '',
        });
      } else {
        const msg = data.message || 'Unable to submit inquiry. Please check your details.';
        setErrorMsg(msg);
        pushToast('error', msg);
      }
    } catch {
      const msg = 'Network error. Please try again.';
      setErrorMsg(msg);
      pushToast('error', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-16 sm:py-24 lg:py-32 bg-[#050505] relative overflow-hidden">
      <Toast toasts={toasts} onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 85% 35%, rgba(59,130,246,0.12), transparent 55%)',
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono tracking-[0.3em] text-blue-500 uppercase block mb-3">
                GET IN TOUCH
              </span>
              <h2 className="font-syne font-black text-4xl sm:text-5xl md:text-6xl lg:text-7xl tracking-tight text-white uppercase mb-6 leading-[0.95]">
                {settings?.contactHeading || "LET'S CREATE SOMETHING UNFORGETTABLE."}
              </h2>
              <p className="text-zinc-300 text-base md:text-lg font-normal leading-relaxed mb-8">
                {settings?.contactSubheading || "Have an idea, project or story? Let's turn it into something visual."}
              </p>

              <div className="flex flex-wrap gap-3 mb-10">
                <a
                  href={`tel:${cleanPhone}`}
                  className="px-6 py-3 rounded-full bg-zinc-900 border border-zinc-800 hover:border-blue-500 text-white font-bold text-xs tracking-wider uppercase flex items-center gap-2 transition-colors"
                >
                  <Phone size={14} className="text-blue-400" /> CALL ME
                </a>

                <a
                  href={`https://wa.me/${cleanPhone.replace('+', '')}?text=Hi%20Faris,%20I'd%20like%20to%20discuss%20a%20creative%20project!`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 rounded-full bg-emerald-950/40 border border-emerald-800/60 hover:border-emerald-500 text-emerald-300 font-bold text-xs tracking-wider uppercase flex items-center gap-2 transition-colors"
                >
                  <MessageSquare size={14} /> WHATSAPP
                </a>
              </div>
            </div>

            <div className="flex flex-col gap-4 border-t border-zinc-900 pt-8 font-mono text-xs text-zinc-400">
              <a href={`tel:${cleanPhone}`} className="flex items-center gap-3 hover:text-white transition-colors">
                <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-blue-400 shrink-0">
                  <Phone size={14} />
                </div>
                <span>{phoneNum}</span>
              </a>

              <a href={`mailto:${emailAddr}`} className="flex items-center gap-3 hover:text-white transition-colors">
                <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-blue-400 shrink-0">
                  <Mail size={14} />
                </div>
                <span>{emailAddr}</span>
              </a>

              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-blue-400 shrink-0">
                  <MapPin size={14} />
                </div>
                <span>{locationStr}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 md:p-12 rounded-3xl bg-zinc-900/50 border border-zinc-800 shadow-2xl">
              {submitted ? (
                <div className="py-12 sm:py-16 flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-6">
                    <CheckCircle2 size={36} />
                  </div>
                  <h3 className="font-syne font-extrabold text-2xl text-white mb-2">INQUIRY RECEIVED</h3>
                  <p className="text-zinc-400 text-sm max-w-md mb-8">
                    Thank you for reaching out! Muhammed Faris will review your project details and respond via email/phone promptly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="px-6 py-2.5 rounded-full bg-zinc-800 text-white text-xs font-bold uppercase tracking-widest hover:bg-zinc-700 transition-colors"
                  >
                    SEND ANOTHER MESSAGE
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-5 sm:gap-6">
                  <h3 className="font-syne font-bold text-xl text-white tracking-tight mb-1">
                    START A PROJECT INQUIRY
                  </h3>

                  {errorMsg && (
                    <div role="alert" className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs font-mono">
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase">
                        YOUR NAME *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="John Doe"
                        className="w-full px-4 py-3.5 rounded-xl bg-black/60 border border-zinc-800 text-white text-sm focus:outline-none focus:border-blue-500 transition-colors"
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase">
                        EMAIL ADDRESS *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="john@example.com"
                        className="w-full px-4 py-3.5 rounded-xl bg-black/60 border border-zinc-800 text-white text-sm focus:outline-none focus:border-blue-500 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase">
                        PHONE NUMBER
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+91 91881 28454"
                        className="w-full px-4 py-3.5 rounded-xl bg-black/60 border border-zinc-800 text-white text-sm focus:outline-none focus:border-blue-500 transition-colors"
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase">
                        PROJECT TYPE *
                      </label>
                      <select
                        value={formData.projectType}
                        onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                        className="w-full px-4 py-3.5 rounded-xl bg-black/60 border border-zinc-800 text-white text-sm focus:outline-none focus:border-blue-500 transition-colors appearance-none cursor-pointer"
                      >
                        {projectTypes.map((type) => (
                          <option key={type} value={type} className="bg-zinc-900 text-white">
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase">
                      ESTIMATED BUDGET
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {budgetRanges.map((range) => (
                        <button
                          type="button"
                          key={range}
                          onClick={() => setFormData({ ...formData, budget: range })}
                          className={`py-2.5 px-3 rounded-lg text-xs font-mono transition-colors ${
                            formData.budget === range
                              ? 'bg-blue-600 text-white border border-blue-400'
                              : 'bg-black/40 border border-zinc-800 text-zinc-400 hover:text-white'
                          }`}
                        >
                          {range}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-mono tracking-widest text-zinc-400 uppercase">
                      PROJECT DESCRIPTION / MESSAGE *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Tell me about your project, timelines, visual goals and footage status..."
                      className="w-full px-4 py-3.5 rounded-xl bg-black/60 border border-zinc-800 text-white text-sm focus:outline-none focus:border-blue-500 transition-colors resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-extrabold text-xs tracking-widest uppercase transition-colors flex items-center justify-center gap-2 shadow-lg shadow-blue-950/50 mt-1"
                  >
                    {loading ? (
                      <span>SENDING INQUIRY...</span>
                    ) : (
                      <>
                        <span>SUBMIT PROJECT INQUIRY</span>
                        <Send size={16} />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
