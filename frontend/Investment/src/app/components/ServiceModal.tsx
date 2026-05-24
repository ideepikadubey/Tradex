import { motion, AnimatePresence } from 'motion/react';
import { X, Send, MessageCircle } from 'lucide-react';
import { useState } from 'react';

interface ServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ServiceModal({ isOpen, onClose }: ServiceModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [query, setQuery] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/support/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, query }),
      });

      if (response.ok) {
        setSubmitted(true);
        setTimeout(() => {
          setSubmitted(false);
          setName('');
          setEmail('');
          setQuery('');
          onClose();
        }, 3000);
      } else {
        alert('Failed to send query. Please try again.');
      }
    } catch (error) {
      alert('Error sending query. Check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 transition-opacity" onClick={onClose} />
          <motion.div
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[95%] max-w-lg bg-[#0a0514]/90 border border-white/10 shadow-[0_0_50px_rgba(0,240,255,0.15)] rounded-3xl z-50 overflow-hidden backdrop-blur-xl"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", bounce: 0.4, duration: 0.6 }}
          >
            <div className="relative p-8">
              {/* Decorative Background Glows */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/20 rounded-full blur-[50px] pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/20 rounded-full blur-[50px] pointer-events-none" />

              <div className="flex justify-between items-center mb-8 relative z-10">
                <h2 className="text-2xl font-bold flex items-center gap-3 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-primary">
                  <MessageCircle className="w-6 h-6 text-cyan-400" />
                  Service & Support
                </h2>
                <button onClick={onClose} className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-all">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {!submitted ? (
                <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
                  <div className="space-y-1">
                    <label className="text-sm font-semibold text-muted-foreground ml-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                      placeholder="Enter your name"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-semibold text-muted-foreground ml-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                      placeholder="name@example.com"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-semibold text-muted-foreground ml-1">How can we help you?</label>
                    <textarea
                      required
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 h-28 resize-none text-white placeholder-white/30 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
                      placeholder="Describe your issue or query here..."
                    />
                  </div>
                  
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 mt-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,240,255,0.3)] hover:shadow-[0_0_30px_rgba(0,240,255,0.5)] transition-all hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Send className="w-5 h-5" />
                        Send Message
                      </>
                    )}
                  </button>

                  <div className="pt-6 border-t border-white/10 text-center space-y-4">
                    <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Or reach us directly</p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                      <a
                        href="https://wa.me/918764355515"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-all font-semibold text-sm border border-green-500/20"
                      >
                        <MessageCircle className="w-4 h-4" />
                        WhatsApp Support
                      </a>
                      <a
                        href="https://t.me/+yi-13vuNz8VkMjk1"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 transition-all font-semibold text-sm border border-cyan-500/20"
                      >
                        <Send className="w-4 h-4" />
                        Official Telegram
                      </a>
                    </div>
                  </div>
                </form>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-12 relative z-10"
                >
                  <div className="w-20 h-20 bg-gradient-to-tr from-cyan-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(0,240,255,0.4)]">
                    <Send className="w-10 h-10 text-white translate-x-0.5 -translate-y-0.5" />
                  </div>
                  <h3 className="text-3xl font-black mb-2 text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">Message Sent!</h3>
                  <p className="text-muted-foreground text-lg">Our support team will get back to you shortly.</p>
                </motion.div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
