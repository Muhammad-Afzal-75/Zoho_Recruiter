import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SEND_OTP_URL, VERIFY_OTP_URL } from '../api';
import { Sparkles, Apple, Linkedin, Smartphone, Eye, EyeOff } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
    const navigate = useNavigate();
    const { login } = useContext(AuthContext);
    const [formData, setFormData] = React.useState({
        email: '',
        password: '',
        otp: ''
    });
    const [loading, setLoading] = React.useState(false);
    const [step, setStep] = React.useState(1);
    const [showPassword, setShowPassword] = React.useState(false);

    // Handle URL query params for social login
    React.useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const error = params.get('error');
        const userData = params.get('userData');

        if (error) {
            alert('Social Login Failed: ' + error);
        }

        if (userData) {
            try {
                const user = JSON.parse(decodeURIComponent(userData));
                login(user); // Set user data from OAuth
                navigate(`/${user.orgId}/dashboard`); // Redirect to org-specific dashboard
            } catch (e) {
                console.error('Error parsing user data:', e);
            }
        }
    }, [navigate, login]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleNext = (e) => {
        e.preventDefault();
        if (formData.email) {
            setStep(3); // Skip straight to Password step
        } else {
            alert('Please enter your email');
        }
    };

    const [timer, setTimer] = React.useState(59);
    const [canResend, setCanResend] = React.useState(false);

    React.useEffect(() => {
        let interval;
        if (step === 5 && timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        } else if (timer === 0) {
            setCanResend(true);
        }
        return () => clearInterval(interval);
    }, [step, timer]);

    const handleSendOtp = async () => {
        console.log('FRONTEND DEBUG: Sending OTP Request to http://localhost:5000/api/auth/sendotp'); // DEBUG LOG
        setLoading(true);
        try {
            const response = await fetch(SEND_OTP_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ email: formData.email })
            });
            const data = await response.json();
            if (response.ok) {
                alert(data.data || 'OTP sent to your email');
                setStep(5);
                setTimer(59); // Reset timer
                setCanResend(false);
            } else {
                alert(data.message || 'Failed to send OTP');
            }
        } catch (error) {
            console.error(error);
            alert('Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async () => {
        setLoading(true);
        try {
            const response = await fetch(VERIFY_OTP_URL, { // CHANGED TO ABSOLUTE URL
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ email: formData.email, otp: formData.otp })
            });
            const data = await response.json();
            if (response.ok) {
                login(data); // Pass user data from response
                alert('OTP Verified! Login Successful.');
                navigate(`/${data.orgId}/dashboard`);
            } else {
                alert(data.message || 'Invalid OTP');
            }
        } catch (error) {
            console.error(error);
            alert('Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include', // Send cookies
                body: JSON.stringify(formData)
            });
            const data = await response.json();
            if (response.ok) {
                login(data); // Update auth state with user data (including orgId)
                alert('Login Successful!');
                navigate(`/${data.orgId}/dashboard`);
            } else {
                alert(data.message || 'Login failed');
            }
        } catch (error) {
            console.error(error);
            alert('Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex h-screen w-full bg-gray-50 items-center justify-center p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl flex overflow-hidden lg:h-[600px]">
                {/* Left Side */}
                <div className="w-full lg:w-1/2 p-10 flex flex-col justify-between">
                    <div>
                        <div className="flex justify-between items-start mb-8">
                            <div className="flex gap-1">
                                <div className="w-8 h-8 bg-red-500 rounded text-xs text-white flex items-center justify-center">Z</div>
                                <div className="w-8 h-8 bg-green-500 rounded text-xs text-white flex items-center justify-center">O</div>
                                <div className="w-8 h-8 bg-blue-500 rounded text-xs text-white flex items-center justify-center">H</div>
                                <div className="w-8 h-8 bg-yellow-500 rounded text-xs text-white flex items-center justify-center">O</div>
                            </div>
                            <button className="flex items-center gap-2 bg-blue-800 text-white px-3 py-1.5 rounded-full text-xs font-semibold shadow-md hover:bg-blue-900 transition">
                                <Sparkles className="w-3 h-3 text-yellow-300" /> Try smart sign-in
                            </button>
                        </div>

                        <h1 className="text-2xl font-bold text-gray-800 mb-1">Sign in</h1>
                        <p className="text-gray-500 text-sm mb-6">to access Recruit</p>

                        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                            {/* STEP 1: EMAIL */}
                            {step === 1 && (
                                <div>
                                    <input
                                        type="text"
                                        name="email"
                                        placeholder="Email address or mobile number"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-blue-500 bg-gray-50 text-sm"
                                        autoFocus
                                    />
                                    <button
                                        onClick={handleNext}
                                        className="w-full bg-[#0091FF] text-white py-2.5 rounded hover:bg-blue-600 transition font-medium mt-4"
                                    >
                                        Next
                                    </button>
                                </div>
                            )}

                            {/* STEP 3: PASSWORD */}
                            {step === 3 && (
                                <div className="space-y-6">
                                    {/* Email Display Box */}
                                    <div className="flex items-center justify-between p-3 border border-gray-300 rounded hover:border-blue-400 transition-colors group">
                                        <span className="text-gray-800 text-sm font-medium">{formData.email}</span>
                                        <button
                                            type="button"
                                            onClick={() => setStep(1)}
                                            className="text-[#0091FF] text-sm font-medium hover:underline opacity-80 group-hover:opacity-100"
                                        >
                                            Change
                                        </button>
                                    </div>

                                    {/* Password Input */}
                                    <div className="space-y-1">
                                        <div className="relative">
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                name="password"
                                                placeholder="Password"
                                                value={formData.password}
                                                onChange={handleChange}
                                                className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-[#0091FF] focus:ring-1 focus:ring-[#0091FF] transition"
                                                autoFocus
                                            />
                                            {showPassword ? (
                                                <Eye className="absolute right-3 top-3 text-gray-500 cursor-pointer w-5 h-5" onClick={() => setShowPassword(false)} />
                                            ) : (
                                                <EyeOff className="absolute right-3 top-3 text-gray-500 cursor-pointer w-5 h-5" onClick={() => setShowPassword(true)} />
                                            )}
                                        </div>
                                    </div>

                                    {/* Links Row */}
                                    <div className="flex justify-between items-center pt-1">
                                        <button
                                            type="button"
                                            onClick={handleSendOtp}
                                            className="text-[#0091FF] text-sm hover:underline font-medium"
                                        >
                                            Sign in using email OTP
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setStep(4)}
                                            className="text-[#0091FF] text-sm hover:underline font-medium"
                                        >
                                            Forgot password?
                                        </button>
                                    </div>

                                    {/* Sign In Button */}
                                    <button
                                        onClick={handleSubmit}
                                        disabled={loading}
                                        className="w-full bg-[#0091FF] text-white py-3 rounded font-bold text-sm hover:bg-blue-600 transition shadow-sm disabled:opacity-70"
                                    >
                                        {loading ? 'Signing in...' : 'Sign in'}
                                    </button>
                                </div>
                            )}

                            {/* STEP 4: FORGOT PASSWORD - LAST PASSWORD */}
                            {step === 4 && (
                                <div className="space-y-6">
                                    {/* Email Display Box */}
                                    <div className="flex items-center justify-between p-3 border border-gray-300 rounded hover:border-blue-400 transition-colors group">
                                        <span className="text-gray-800 text-sm font-medium">{formData.email}</span>
                                        <button
                                            type="button"
                                            onClick={() => setStep(1)}
                                            className="text-[#0091FF] text-sm font-medium hover:underline opacity-80 group-hover:opacity-100"
                                        >
                                            Change
                                        </button>
                                    </div>

                                    <div>
                                        <h2 className="text-xl font-bold text-gray-800 mb-1">Forgot password</h2>
                                        <p className="text-gray-500 text-xs mb-4">
                                            Enter the last password you remember with this Zoho account. If it matches, you can continue to sign in.
                                        </p>
                                    </div>

                                    {/* Last Password Input */}
                                    <div className="space-y-1">
                                        <input
                                            type="password"
                                            name="lastPassword"
                                            placeholder="Enter last password"
                                            className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-[#0091FF] focus:ring-1 focus:ring-[#0091FF] transition"
                                            autoFocus
                                        />
                                    </div>

                                    {/* Verify Password Button */}
                                    <button
                                        onClick={() => alert('This feature is a placeholder. Click "Continue to reset password" below.')}
                                        className="w-full bg-[#0091FF] text-white py-3 rounded font-bold text-sm hover:bg-blue-600 transition shadow-sm"
                                    >
                                        Verify Password
                                    </button>

                                    <div className="text-center pt-2">
                                        <button
                                            type="button"
                                            onClick={handleSendOtp}
                                            className="text-[#0091FF] text-sm hover:underline font-medium"
                                        >
                                            Continue to reset password
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* STEP 5: LOGIN OTP */}
                            {step === 5 && (
                                <div className="space-y-4">
                                    <input
                                        type="text"
                                        name="otp"
                                        value={formData.otp || ''}
                                        onChange={handleChange}
                                        placeholder="Enter OTP"
                                        className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:border-blue-500 bg-gray-50 text-sm"
                                    />
                                    <button
                                        onClick={handleVerifyOtp}
                                        disabled={loading}
                                        className="w-full bg-[#0091FF] text-white py-2.5 rounded hover:bg-blue-600 transition font-medium disabled:opacity-70"
                                    >
                                        {loading ? 'Verifying...' : 'Verify'}
                                    </button>

                                    <div className="text-center mt-3">
                                        {canResend ? (
                                            <button
                                                type="button"
                                                onClick={handleSendOtp}
                                                className="text-[#0091FF] text-sm hover:underline font-medium"
                                            >
                                                Resend OTP
                                            </button>
                                        ) : (
                                            <p className="text-xs text-gray-500">
                                                Resend in <span className="font-medium">{timer}s</span>
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* STEP 6: RESET PASSWORD OTP (Same as Step 5 but different context if needed, reused 5 logic usually works but separate UI requested) */}

                            {/* For simplicity we can reuse Step 5 logic for now since handleVerifyOtp redirects to home. 
                  But strictly speaking, Reset Password flow should ask for NEW password after OTP. 
                  Given user request "otp direct gmail...", verifying OTP is the main goal here. 
                  I will route the "Continue to reset password" to Step 5 (OTP) for now to keep it simple and working. 
              */}
                        </form>

                        <div className="mt-8">
                            <p className="text-sm text-gray-500 mb-3">Sign in using</p>
                            <div className="flex gap-2">
                                <div className="w-8 h-8 bg-black hover:opacity-80 rounded flex items-center justify-center cursor-pointer text-white"><Apple size={16} /></div>
                                <a href="http://localhost:5000/api/auth/google" className="w-8 h-8 bg-[#DB4437] hover:opacity-80 rounded flex items-center justify-center cursor-pointer text-white font-bold text-sm">
                                    G
                                </a>
                                <a href="http://localhost:5000/api/auth/linkedin" className="w-8 h-8 bg-[#0077B5] hover:opacity-80 rounded flex items-center justify-center cursor-pointer text-white">
                                    <Linkedin size={16} />
                                </a>
                            </div>
                        </div>

                        <div className="mt-8 text-center lg:text-left">
                            <p className="text-sm text-gray-600">
                                Don't have a Zoho account? <Link to="/signup" className="text-[#0091FF] hover:underline">Sign up now</Link>
                            </p>
                        </div>
                    </div>
                </div>

                {/* Right Side Illustration */}
                <div className="hidden lg:flex w-1/2 bg-white flex-col items-center justify-center p-10 border-l border-gray-100 relative">
                    <div className="absolute top-10 right-10">
                        <div className="border border-blue-500 rounded p-1">
                            <Smartphone className="w-5 h-5 text-blue-500" />
                        </div>
                    </div>

                    <div className="w-64 h-48 bg-blue-50 rounded-lg flex items-center justify-center relative">
                        <Smartphone className="w-24 h-24 text-blue-200" />
                    </div>

                    <h2 className="text-xl font-bold text-gray-800 mb-2">Passwordless sign-in</h2>
                    <p className="text-center text-sm text-gray-500 max-w-xs mb-6">
                        Move away from risky passwords and experience one-tap access to Zoho. Download and install OneAuth.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
