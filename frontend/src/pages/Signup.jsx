import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Signup = () => {


    const countries = [
        { code: 'PK', name: 'Pakistan', dial_code: '+92' },
        { code: 'US', name: 'United States', dial_code: '+1' },
        { code: 'CA', name: 'Canada', dial_code: '+1' },
        { code: 'GB', name: 'United Kingdom', dial_code: '+44' },
        { code: 'IN', name: 'India', dial_code: '+91' },
        { code: 'AE', name: 'United Arab Emirates', dial_code: '+971' },
        { code: 'SA', name: 'Saudi Arabia', dial_code: '+966' },
        { code: 'AU', name: 'Australia', dial_code: '+61' },
        { code: 'DE', name: 'Germany', dial_code: '+49' },
        { code: 'FR', name: 'France', dial_code: '+33' },
        { code: 'JP', name: 'Japan', dial_code: '+81' },
        { code: 'CN', name: 'China', dial_code: '+86' },
        { code: 'BR', name: 'Brazil', dial_code: '+55' },

    ];
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        hiringAs: 'Staffing Agency',
        phoneNumber: '',
        countryCode: '+92',
        agreedToTerms: false
    });
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();
    const { login } = useContext(AuthContext);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const payload = {
                ...formData,
                phoneNumber: `${formData.countryCode}${formData.phoneNumber}`
            };

            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include', // Send cookies
                body: JSON.stringify(payload),
            });
            const data = await response.json();

            if (response.ok) {
                login(data); // Pass user data from response
                alert('Registration Successful!');
                navigate(`/${data.orgId}/dashboard`);
            } else {
                alert(data.message || 'Registration failed');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex h-screen overflow-hidden font-sans">
            {/* Left Side - Dark Panel with Testimonials */}
            <div className="hidden lg:flex lg:w-[40%] bg-[#0B1221] text-white flex-col justify-center items-center p-12 relative overflow-hidden">
                {/* Background Pattern simulation */}
                <div className="absolute inset-0 opacity-10"
                    style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}>
                </div>

                <div className="z-10 max-w-md text-center space-y-12">
                    <div className="flex flex-col items-center max-w-lg">
                        <p className="text-lg font-medium leading-relaxed mb-4 text-center text-gray-300">
                            "The Mckinsey Global Institute found that productivity improves by 20-25% in organizations with connected employees. Zoho cliq reimagines team communication to overcome the barriers posted by conventional communication platforms to bolster productivity."
                        </p>
                    </div>


                </div>

                {/* Logo top left */}
                <div className="absolute top-8 left-8 flex gap-1">
                    <div className="w-6 h-6 border border-red-500 rounded text-[8px] flex items-center justify-center text-red-500">Z</div>
                    <div className="w-6 h-6 border border-green-500 rounded text-[8px] flex items-center justify-center text-green-500">O</div>
                    <div className="w-6 h-6 border border-blue-500 rounded text-[8px] flex items-center justify-center text-blue-500">H</div>
                    <div className="w-6 h-6 border border-yellow-500 rounded text-[8px] flex items-center justify-center text-yellow-500">O</div>
                </div>
            </div>

            {/* Right Side - Signup Form */}
            <div className="w-full lg:w-[60%] bg-white p-8 lg:p-16 overflow-y-auto">
                <div className="max-w-xl mx-auto">
                    {/* Top Actions */}
                    <div className="flex justify-end items-center text-sm mb-12">
                        <span className="text-gray-500 mr-2">Have a Zoho Account?</span>
                        <Link to="/login" className="text-red-500 font-bold hover:underline">SIGN IN</Link>
                    </div>

                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex items-center gap-2 mb-6">
                            <div className="bg-red-500 p-1.5 rounded-lg">
                                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                            </div>
                            <div className="text-2xl font-semibold text-gray-800">
                                Zoho <span className="font-normal">Recruit</span>
                            </div>
                        </div>

                        <div className="bg-[#3B282A] text-white p-4 rounded-md flex justify-between items-center mb-8">
                            <span className="font-medium text-sm">Looking for a job at Zoho? <a href="#" className="underline font-bold ml-1">Click here</a></span>
                        </div>

                        <h2 className="text-lg font-semibold text-gray-900 mb-1">Are you a recruiter or a hiring manager?</h2>
                        <p className="text-sm text-gray-600 mb-6">Sign Up for Enterprise plan | 15 days Free Trial</p>
                    </div>

                    {/* Form */}
                    <form className="space-y-5" onSubmit={handleSubmit}>

                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700">Hiring as:</label>
                            <div className="flex gap-6">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="radio" name="hiringAs" value="Staffing Agency" checked={formData.hiringAs === 'Staffing Agency'} onChange={handleChange} className="w-4 h-4 text-red-600 focus:ring-red-500" />
                                    <span className="text-sm font-medium text-gray-800">Staffing Agency</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="radio" name="hiringAs" value="Corporate HRs" checked={formData.hiringAs === 'Corporate HRs'} onChange={handleChange} className="w-4 h-4 text-red-600 focus:ring-red-500" />
                                    <span className="text-sm font-medium text-gray-800">Corporate HRs</span>
                                </label>
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium text-gray-700">Full Name</label>
                            <input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full p-2.5 border border-gray-400 rounded hover:border-black focus:border-[#F0483E] focus:outline-none transition-colors" />
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium text-gray-700">Email *</label>
                            <input type="email" name="email" value={formData.email} onChange={handleChange} required className="w-full p-2.5 border border-gray-400 rounded hover:border-black focus:border-[#F0483E] focus:outline-none transition-colors" />
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium text-gray-700">Password *</label>
                            <div className="relative">
                                <input type={showPassword ? "text" : "password"} name="password" value={formData.password} onChange={handleChange} required className="w-full p-2.5 border border-gray-400 rounded hover:border-black focus:border-[#F0483E] focus:outline-none transition-colors" />
                                {showPassword ? (
                                    <Eye className="absolute right-3 top-3 text-gray-500 cursor-pointer w-5 h-5" onClick={() => setShowPassword(false)} />
                                ) : (
                                    <EyeOff className="absolute right-3 top-3 text-gray-500 cursor-pointer w-5 h-5" onClick={() => setShowPassword(true)} />
                                )}
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-sm font-medium text-gray-700">Phone Number *</label>
                            <div className="flex">
                                <select
                                    name="countryCode"
                                    value={formData.countryCode}
                                    onChange={handleChange}
                                    className="p-2.5 border border-gray-400 border-r-0 rounded-l bg-gray-50 hover:border-black focus:outline-none text-sm w-36"
                                >
                                    {countries.map((country) => (
                                        <option key={country.code} value={country.dial_code}>
                                            {country.name} ({country.dial_code})
                                        </option>
                                    ))}
                                </select>
                                <input type="tel" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} required className="flex-1 p-2.5 border border-gray-400 rounded-r hover:border-black focus:border-[#F0483E] focus:outline-none transition-colors" />
                            </div>
                        </div>

                        <div className="text-xs text-gray-500 py-1">
                            Your data will be stored in the US data center.
                        </div>

                        <div className="flex items-start gap-2">
                            <input type="checkbox" name="agreedToTerms" checked={formData.agreedToTerms} onChange={handleChange} required className="mt-1 w-4 h-4 text-red-600 rounded border-gray-300 focus:ring-red-500" />
                            <span className="text-xs text-gray-700">
                                I agree to the <a href="#" className="font-bold underline">Terms of Service</a> and <a href="#" className="font-bold underline">Privacy Policy</a>.
                            </span>
                        </div>

                        <button type="submit" disabled={loading} className="w-full bg-[#F0483E] text-white py-3 rounded font-bold hover:bg-red-700 transition shadow-sm text-sm uppercase disabled:opacity-70">
                            {loading ? 'Signing Up...' : 'Sign up'}
                        </button>

                        <div className="flex items-center gap-3 mt-4">
                            <span className="text-sm text-gray-500">or sign in using</span>
                            <div className="flex gap-2">
                                <a href="http://localhost:5000/api/auth/google" className="p-1 border bg-white border-gray-300 rounded hover:bg-gray-50 flex items-center justify-center">
                                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                    </svg>
                                </a>
                                <a href="http://localhost:5000/api/auth/linkedin" className="p-1 border bg-[#0077b5] border-transparent rounded hover:opacity-90 flex items-center justify-center">
                                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg>
                                </a>
                                <button type="button" className="p-1 border bg-[#f25022] border-transparent rounded hover:opacity-90 flex items-center justify-center"><svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M11 11v-11h-11v11h11zm13 0v-11h-11v11h11zm-13 13v-11h-11v11h11zm13 0v-11h-11v11h11z" /></svg></button>
                            </div>
                        </div>
                    </form>

                    <div className="mt-16 text-center text-xs text-gray-500">
                        © 2025, Zoho Corporation Pvt. Ltd. All Rights Reserved.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Signup;
