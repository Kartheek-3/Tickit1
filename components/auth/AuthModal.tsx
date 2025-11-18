import React, { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { UserRole } from '../../types';
import Spinner from '../ui/Spinner';

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
}

type AuthStep = 'initial' | 'login' | 'signup' | 'forgotPassword' | 'resetSent';

const roleOptions: { id: UserRole; label: string }[] = [
    { id: 'event_manager', label: 'Event Manager' },
    { id: 'restaurant_manager', label: 'Restaurant Manager' }
];

const GoogleIcon: React.FC = () => (
    <svg className="w-5 h-5 mr-3" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12
	c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24
	c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
        <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657
	C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
        <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36
	c-5.222,0-9.519-3.487-11.187-8.264l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
        <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574
	c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
    </svg>
);

const EyeIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
);

const EyeOffIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243l-4.243-4.243z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 9.879A3 3 0 0112 9h.01M15 12a3 3 0 01-3 3m-3-3a3 3 0 013-3m-3-3l6 6m-6-6l-1.5-1.5M12 5c4.478 0 8.268 2.943 9.543 7a9.97 9.97 0 01-2.43 3.971" />
    </svg>
);


const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
    const [step, setStep] = useState<AuthStep>('initial');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [name, setName] = useState('');
    const [roles, setRoles] = useState<UserRole[]>(['user']);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    
    const { login, signup, sendPasswordReset, signInWithGoogle } = useAuth();
    const { addManagerRequest } = useData();
    
    const inputStyle = "w-full bg-gray-100 dark:bg-brand-dark text-brand-dark dark:text-white p-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-red";

    useEffect(() => {
        if (!isOpen) {
            setTimeout(() => {
                setStep('initial');
                setEmail('');
                setPassword('');
                setConfirmPassword('');
                setName('');
                setError('');
                setRoles(['user']);
                setShowPassword(false);
            }, 300);
        }
    }, [isOpen]);

    const handleRoleChange = (role: UserRole) => {
        setRoles(prev => 
            prev.includes(role) 
            ? prev.filter(r => r !== role)
            : [...prev, role]
        );
    };
    
    const goToStep = (nextStep: AuthStep) => {
        setStep(nextStep);
        setError('');
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            await login(email, password);
            // onClose will be called by AuthContext listener
        } catch (err: any) {
            const errorCode = err.code;
            let friendlyMessage = 'Failed to login. Please check your credentials.';
            if (errorCode === 'auth/invalid-credential') {
                friendlyMessage = 'Invalid email or password. Please try again. If this is your first time, you may need to Sign Up first.';
            } else if (errorCode === 'auth/user-not-found') {
                 friendlyMessage = 'No account found with this email. Please Sign Up.';
            }
            setError(friendlyMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/;
        if (!passwordRegex.test(password)) {
            setError("Password must be at least 6 characters long and include uppercase, lowercase, a number, and a special character (@$!%*?&).");
            return;
        }

        setError('');
        setIsLoading(true);
        try {
            // Provide a default name for the admin user during signup
            const signupName = email.toLowerCase() === 'admin@cinesphere.com' && !name ? 'Admin' : name;
            if (!signupName) {
                 setError("Please enter your name.");
                 setIsLoading(false);
                 return;
            }
            await signup(email, password, signupName, roles, addManagerRequest);
             // onClose will be called by AuthContext listener
        } catch (err: any) {
            setError(err.message || 'Failed to create an account. The email may already be in use.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleSignIn = async () => {
        setError('');
        setIsLoading(true);
        try {
            await signInWithGoogle();
            // Modal will be closed by the context on success
        } catch (err: any) {
            let friendlyMessage = 'Failed to sign in with Google. Please try again.';
            if (err.code === 'auth/popup-closed-by-user') {
                friendlyMessage = 'Sign-in cancelled. Please try again.';
            } else if (err.code === 'auth/account-exists-with-different-credential') {
                friendlyMessage = 'An account already exists with the same email address but different sign-in credentials. Try logging in with the original method.';
            }
            setError(friendlyMessage);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handlePasswordReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            await sendPasswordReset(email);
            goToStep('resetSent');
        } catch (err: any) {
            setError(err.message || 'Could not send password reset email.');
        } finally {
            setIsLoading(false);
        }
    };

    const renderStep = () => {
        switch (step) {
            case 'initial':
                return (
                    <div className="text-center space-y-4">
                        <p className="text-xl text-gray-600 dark:text-gray-300">Welcome to Tickit</p>
                        <Button onClick={() => goToStep('login')} className="w-full">Login</Button>
                        <Button onClick={() => goToStep('signup')} variant="secondary" className="w-full">Sign Up</Button>
                    </div>
                );
            case 'login':
                return (
                    <form onSubmit={handleLogin} className="space-y-4">
                        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className={inputStyle} required />
                        <div>
                            <div className="relative">
                                <input type={showPassword ? "text" : "password"} placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className={`${inputStyle} pr-10`} required />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-black dark:text-white" aria-label={showPassword ? "Hide password" : "Show password"}>
                                    {showPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                                </button>
                            </div>
                            <div className="flex items-center mt-2">
                                <input id="show-password-login" type="checkbox" checked={showPassword} onChange={() => setShowPassword(!showPassword)} className="h-4 w-4 rounded text-brand-red bg-gray-200 dark:bg-brand-gray border-gray-400 dark:border-gray-500 focus:ring-brand-red cursor-pointer"/>
                                <label htmlFor="show-password-login" className="ml-2 text-sm text-gray-600 dark:text-gray-300 cursor-pointer">Show password</label>
                            </div>
                        </div>
                        <div className="text-right text-xs">
                            <button type="button" onClick={() => goToStep('forgotPassword')} className="text-gray-500 dark:text-gray-400 hover:text-brand-red underline">
                                Forgot Password?
                            </button>
                        </div>
                        <Button type="submit" className="w-full" disabled={isLoading}>
                             {isLoading ? <Spinner size="sm" /> : 'Login'}
                        </Button>
                        <div className="relative flex py-2 items-center">
                            <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
                            <span className="flex-shrink mx-4 text-gray-500 dark:text-gray-400 text-xs uppercase">Or</span>
                            <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
                        </div>
                        <button
                            type="button"
                            onClick={handleGoogleSignIn}
                            disabled={isLoading}
                            className="w-full flex items-center justify-center p-3 rounded-lg bg-white text-gray-800 font-semibold hover:bg-gray-200 transition border border-gray-300 shadow-sm"
                        >
                            <GoogleIcon />
                            Sign in with Google
                        </button>
                        <p className="text-sm text-center text-gray-500 dark:text-gray-400">No account? <button type="button" onClick={() => goToStep('signup')} className="text-brand-red">Sign up</button></p>
                    </form>
                );
            case 'signup':
                 return (
                    <form onSubmit={handleSignup} className="space-y-4">
                        <input type="text" placeholder="Name" value={name} onChange={e => setName(e.target.value)} className={inputStyle} required />
                        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className={inputStyle} required />
                        <div className="relative">
                            <input type={showPassword ? "text" : "password"} placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className={`${inputStyle} pr-10`} required />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-black dark:text-white" aria-label={showPassword ? "Hide password" : "Show password"}>
                                {showPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                            </button>
                        </div>
                        <div>
                             <div className="relative">
                                <input type={showPassword ? "text" : "password"} placeholder="Confirm Password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className={`${inputStyle} pr-10`} required />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-black dark:text-white" aria-label={showPassword ? "Hide password" : "Show password"}>
                                    {showPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                                </button>
                            </div>
                            <div className="flex items-center mt-2">
                                <input id="show-password-signup" type="checkbox" checked={showPassword} onChange={() => setShowPassword(!showPassword)} className="h-4 w-4 rounded text-brand-red bg-gray-200 dark:bg-brand-gray border-gray-400 dark:border-gray-500 focus:ring-brand-red cursor-pointer"/>
                                <label htmlFor="show-password-signup" className="ml-2 text-sm text-gray-600 dark:text-gray-300 cursor-pointer">Show password</label>
                            </div>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">Register as (optional):</label>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                {roleOptions.map(option => (
                                    <label key={option.id} className={`flex items-center space-x-2 p-2 rounded-lg cursor-pointer ${roles.includes(option.id) ? 'bg-brand-red text-white' : 'bg-gray-100 dark:bg-brand-dark'}`}>
                                        <input type="checkbox" checked={roles.includes(option.id)} onChange={() => handleRoleChange(option.id)} className="h-4 w-4 rounded text-brand-red bg-gray-200 dark:bg-brand-gray border-gray-400 dark:border-gray-500 focus:ring-brand-red" />
                                        <span className="text-sm">{option.label}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading ? <Spinner size="sm" /> : 'Sign Up'}
                        </Button>
                        <div className="relative flex py-2 items-center">
                            <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
                            <span className="flex-shrink mx-4 text-gray-500 dark:text-gray-400 text-xs uppercase">Or</span>
                            <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
                        </div>
                        <button
                            type="button"
                            onClick={handleGoogleSignIn}
                            disabled={isLoading}
                            className="w-full flex items-center justify-center p-3 rounded-lg bg-white text-gray-800 font-semibold hover:bg-gray-200 transition border border-gray-300 shadow-sm"
                        >
                            <GoogleIcon />
                            Sign in with Google
                        </button>
                        <p className="text-sm text-center text-gray-500 dark:text-gray-400">Already have an account? <button type="button" onClick={() => goToStep('login')} className="text-brand-red">Log in</button></p>
                    </form>
                );
            case 'forgotPassword':
                return (
                    <form onSubmit={handlePasswordReset} className="space-y-4">
                        <p className="text-sm text-gray-500 dark:text-gray-400">Enter your email and we'll send you a link to reset your password.</p>
                        <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className={inputStyle} required />
                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading ? <Spinner size="sm" /> : 'Send Reset Link'}
                        </Button>
                        <p className="text-sm text-center text-gray-500 dark:text-gray-400"><button type="button" onClick={() => goToStep('login')} className="text-brand-red">&larr; Back to Login</button></p>
                    </form>
                );
            case 'resetSent':
                return (
                    <div className="text-center space-y-4">
                        <h3 className="text-2xl font-bold">Check Your Email</h3>
                        <p className="text-gray-600 dark:text-gray-300">A password reset link has been sent to <strong className="text-brand-red">{email}</strong>.</p>
                        <Button variant="secondary" onClick={() => goToStep('login')}>Back to Login</Button>
                    </div>
                );
        }
    };
    
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={
            step === 'initial' ? 'Welcome' : 
            step === 'login' ? 'Login' :
            step === 'signup' ? 'Create Account' :
            step === 'forgotPassword' ? 'Reset Password' : 'Link Sent'
        }>
            <div className="mt-4">
                 {error && <p className="text-red-500 text-center mb-4 text-sm bg-red-500/10 p-2 rounded">{error}</p>}
                {renderStep()}
            </div>
        </Modal>
    );
};

export default AuthModal;