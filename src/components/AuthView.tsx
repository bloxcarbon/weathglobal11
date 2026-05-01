import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  Chrome, 
  MessageSquare, 
  Apple,
  ArrowRight,
  XCircle,
  User,
  ChevronLeft,
  CheckCircle2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type AuthMode = 'login' | 'signup' | 'forgot-password';

export default function AuthView() {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const navigate = useNavigate();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAttemptedSubmit(true);
    setError(null);
    setSuccess(null);

    // Simple validation for mock
    if (!email || !password || (mode === 'signup' && !fullName)) {
      return;
    }

    setLoading(true);

    // Simulate Auth Delay
    setTimeout(() => {
      setLoading(false);
      if (mode === 'forgot-password') {
        setSuccess('Password reset link sent to your email.');
        return;
      }
      navigate('/');
    }, 1200);
  };

  const handleSocialLogin = (provider: string) => {
    setSocialLoading(provider);
    setTimeout(() => {
      setSocialLoading(null);
      navigate('/');
    }, 1500);
  };

  const inputErrorClass = (val: string) => 
    attemptedSubmit && !val ? 'border-red-500/50 shadow-[0_0_10px_rgba(239,68,68,0.2)]' : 'border-white/10';

  return (
    <div className="min-h-[calc(100vh-200px)] flex flex-col items-center justify-center p-6 font-sans relative">
      {/* Premium Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-[-1]">
        <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-brand-accent/10 blur-[150px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-purple-600/10 blur-[150px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
        
        {/* Subtle Mesh effect */}
        <div className="absolute inset-0 opacity-[0.15]" 
             style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, #ffffff10 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-[480px]"
      >
        {/* Glassmorphism Card */}
        <div className="backdrop-blur-[24px] bg-white/[0.03] border border-white/10 rounded-[32px] p-8 md:p-12 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)]">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">
              {mode === 'login' && 'Log In'}
              {mode === 'signup' && 'Create Account'}
              {mode === 'forgot-password' && 'Reset Password'}
            </h1>
            <p className="text-white/40 text-sm font-medium">
              {mode === 'login' && 'Welcome back to Global Wealth Elite'}
              {mode === 'signup' && 'Join the world\'s most strategic terminal'}
              {mode === 'forgot-password' && "We'll help you get back to your account"}
            </p>
          </div>

          <AnimatePresence mode="wait">
            {socialLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-12 space-y-4"
              >
                <div className="w-12 h-12 border-2 border-brand-accent/20 border-t-brand-accent rounded-full animate-spin" />
                <p className="text-brand-accent animate-pulse font-bold text-sm">Connecting to {socialLoading}...</p>
              </motion.div>
            ) : (
              <motion.div
                key="content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {mode !== 'forgot-password' && (
                  <>
                    {/* Premium Social Login Grid */}
                    <div className="grid grid-cols-3 gap-3 mb-8">
                      <button 
                        onClick={() => handleSocialLogin('Google')}
                        className="flex items-center justify-center py-3 bg-white/[0.05] hover:bg-white/[0.1] border border-white/5 rounded-2xl transition-all group"
                      >
                        <Chrome className="w-5 h-5 text-white/60 group-hover:text-white transition-colors" />
                      </button>
                      <button 
                        onClick={() => handleSocialLogin('Apple')}
                        className="flex items-center justify-center py-3 bg-white/[0.05] hover:bg-white/[0.1] border border-white/5 rounded-2xl transition-all group"
                      >
                        <Apple className="w-5 h-5 text-white/60 group-hover:text-white transition-colors" />
                      </button>
                      <button 
                        onClick={() => handleSocialLogin('Discord')}
                        className="flex items-center justify-center py-3 bg-white/[0.05] hover:bg-white/[0.1] border border-white/5 rounded-2xl transition-all group"
                      >
                        <MessageSquare className="w-5 h-5 text-white/60 group-hover:text-white transition-colors" />
                      </button>
                    </div>

                    <div className="relative mb-8 text-center">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-white/5"></div>
                      </div>
                      <span className="relative z-10 px-4 bg-black/20 backdrop-blur-md text-[10px] uppercase tracking-[0.3em] font-black text-white/20">
                        Or enter details
                      </span>
                    </div>
                  </>
                )}

                <form onSubmit={handleAuth} className="space-y-5">
                  <AnimatePresence mode="popLayout">
                    {mode === 'signup' && (
                      <motion.div
                        key="fullname"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="space-y-2"
                      >
                        <label className="text-xs font-bold text-white/50 uppercase tracking-widest ml-1">Full Name</label>
                        <div className="relative">
                          <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                          <input 
                            type="text" 
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Alex Morgan"
                            className={`w-full bg-white/[0.03] border ${inputErrorClass(fullName)} focus:border-brand-accent/50 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/10 outline-none transition-all`}
                          />
                        </div>
                      </motion.div>
                    )}

                    <motion.div key="email" className="space-y-2">
                      <label className="text-xs font-bold text-white/50 uppercase tracking-widest ml-1">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                        <input 
                          type="email" 
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@wealth.com"
                          className={`w-full bg-white/[0.03] border ${inputErrorClass(email)} focus:border-brand-accent/50 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/10 outline-none transition-all`}
                        />
                      </div>
                    </motion.div>

                    {mode !== 'forgot-password' && (
                      <motion.div
                        key="password"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="space-y-2"
                      >
                        <div className="flex justify-between items-center px-1">
                          <label className="text-xs font-bold text-white/50 uppercase tracking-widest">Password</label>
                          {mode === 'login' && (
                            <button 
                              type="button" 
                              onClick={() => setMode('forgot-password')}
                              className="text-xs font-bold text-brand-accent hover:text-white transition-colors"
                            >
                              Forgot Access?
                            </button>
                          )}
                        </div>
                        <div className="relative">
                          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                          <input 
                            type={showPassword ? 'text' : 'password'} 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••••••"
                            className={`w-full bg-white/[0.03] border ${inputErrorClass(password)} focus:border-brand-accent/50 rounded-2xl py-4 pl-12 pr-12 text-white placeholder:text-white/10 outline-none transition-all`}
                          />
                          <button 
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-xs font-bold"
                    >
                      <XCircle className="w-4 h-4 shrink-0" />
                      {error}
                    </motion.div>
                  )}

                  {success && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-500 text-xs font-bold"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      {success}
                    </motion.div>
                  )}

                  <button 
                    disabled={loading}
                    className="w-full bg-brand-accent hover:bg-white text-brand-black py-5 rounded-2xl font-black uppercase tracking-[0.2em] transition-all transform active:scale-[0.98] flex items-center justify-center gap-3 mt-4"
                  >
                    {loading ? (
                      <div className="w-6 h-6 border-2 border-brand-black/20 border-t-brand-black rounded-full animate-spin" />
                    ) : (
                      <>
                        {mode === 'login' ? 'Authorize Login' : mode === 'signup' ? 'Create Identity' : 'Request Link'}
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <div className="pt-6 text-center">
                    {mode === 'forgot-password' ? (
                      <button 
                        type="button"
                        onClick={() => setMode('login')}
                        className="flex items-center justify-center gap-2 w-full text-white/40 hover:text-white text-xs font-bold transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Return to terminal access
                      </button>
                    ) : (
                      <p className="text-white/30 text-xs font-bold">
                        {mode === 'login' ? "New operative?" : "Existing operative?"}
                        <button 
                          type="button"
                          onClick={() => {
                            setMode(mode === 'login' ? 'signup' : 'login');
                            setError(null);
                            setSuccess(null);
                            setAttemptedSubmit(false);
                          }}
                          className="ml-2 text-brand-accent hover:text-white transition-colors"
                        >
                          {mode === 'login' ? 'Create Account' : 'Security Login'}
                        </button>
                      </p>
                    )}
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        <p className="mt-10 text-center text-[10px] text-white/10 uppercase tracking-[0.4em] font-black leading-loose">
          Secure Authentication Transmission <br /> Global Wealth Elite Network v5.0
        </p>
      </motion.div>
    </div>
  );
}
