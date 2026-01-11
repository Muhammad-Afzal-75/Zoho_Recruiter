import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Search, Sparkles } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Setup = () => {
    const [scrolled, setScrolled] = useState(false);
    const { user } = useContext(AuthContext);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 10);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const categories = [
        {
            title: 'General',
            links: ['Personal Settings', 'Company Details', 'Email Settings', 'Notification Settings']
        },
        {
            title: 'Users and Control',
            links: [
                { name: 'Users' },
                { name: 'Subscriptions', premium: true },
                { name: 'Security Control' }
            ]
        },
        {
            title: 'Customization',
            links: [
                { name: 'Modules', path: `/${user?.orgId}/modules` },
                { name: 'Templates', path: `/${user?.orgId}/settings/templates` },
                { name: 'Hiring Pipeline' },
                { name: 'Customize Home page' }
            ]
        },
        {
            title: 'Portal Setup',
            links: ['Portal', 'Client Portal']
        },
        {
            title: 'Career Website',
            links: ['Career Site', 'Webforms']
        },
        {
            title: 'Job Board Hub',
            links: ['Job Boards', 'Quick Apply']
        },
        {
            title: 'Marketplace',
            links: ['Google', 'Microsoft', 'Zapier']
        },
        {
            title: 'Data Administration',
            links: [
                { name: 'Data Migration' },
                { name: 'Export' },
                { name: 'Storage', premium: true },
                { name: 'Recycle Bin' },
                { name: 'Activity Log' }
            ]
        },
        {
            title: 'Developer Space',
            links: ['APIs']
        },
        {
            title: 'Telephony',
            links: [
                { name: 'Instant Messaging', premium: true },
                { name: 'Mobile Apps' }
            ]
        },
        {
            title: 'Compliance',
            links: ['GDPR', 'Sub Processors']
        },
        {
            title: 'Zia',
            links: [
                { name: 'Chatbot' },
                { name: 'AI Assist', premium: true },
                { name: 'Profile Summary', premium: true },
                { name: 'AI Interview Insights', premium: true }
            ]
        }
    ];

    return (
        <div className="min-h-screen bg-[#f3f7f9] relative pb-24">
            {/* Background Pattern Overlay */}
            <div
                className="absolute inset-0 opacity-[0.03] pointer-events-none"
                style={{
                    backgroundImage: `radial-gradient(#1e293b 0.5px, transparent 0.5px)`,
                    backgroundSize: '20px 20px'
                }}
            />

            {/* Sub Header */}
            <header className={`sticky top-0 z-[100] px-10 py-4 flex items-center justify-between transition-all duration-200 ${scrolled ? 'bg-white shadow-sm border-b border-slate-200' : 'bg-transparent'}`}>
                <div className="flex items-center gap-4">
                    <h1 className="text-[20px] font-bold text-slate-800 tracking-tight">Setup</h1>
                    <div className="relative w-[300px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                        <input
                            type="text"
                            placeholder="Search"
                            className="w-full pl-9 pr-4 py-1.5 bg-white border border-slate-300 rounded-md text-[13px] outline-none focus:border-blue-500 focus:shadow-md transition-all"
                        />
                    </div>
                </div>
            </header>

            <div className="px-10 py-6 relative z-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-5">
                    {categories.map((category, index) => (
                        <div key={index} className="bg-white p-5 rounded-[10px] shadow-[0_1px_2px_rgba(0,0,0,0.08)] border border-slate-200 flex flex-col h-[240px] hover:shadow-md transition-all duration-200 group/card">
                            <h2 className="text-[14px] font-bold text-slate-900 mb-4 tracking-tight border-b border-slate-50 pb-2.5 group-hover/card:text-blue-600 transition-colors uppercase text-[11px] tracking-wider">{category.title}</h2>
                            <div className="flex-1 overflow-y-auto modules-scrollbar pr-1 custom-scrollbar">
                                <style dangerouslySetInnerHTML={{
                                    __html: `
                                    .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                                    .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
                                    .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
                                `}} />
                                <div className="flex flex-col gap-2">
                                    {category.links.map((link, lIndex) => {
                                        const isObject = typeof link === 'object';
                                        const linkName = isObject ? link.name : link;
                                        const destination = isObject && link.path ? link.path : '#';

                                        return (
                                            <Link
                                                key={lIndex}
                                                to={destination}
                                                className="text-[13px] text-slate-600 hover:text-blue-500 transition-colors flex items-center gap-1.5 no-underline group/link"
                                            >
                                                <span className="group-hover/link:translate-x-0.5 transition-transform">{linkName}</span>
                                                {isObject && link.premium && (
                                                    <Sparkles className="text-amber-400 fill-amber-400" size={10} />
                                                )}
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Bottom Floating Bar (Mimicking Zoho Footer) */}
            <footer className="fixed bottom-0 left-0 right-0 h-8 bg-white border-t border-slate-200 flex items-center px-4 justify-between text-[11px] text-slate-500 z-[1000]">
                <div className="flex gap-4">
                    <span className="cursor-pointer hover:text-slate-800">Chats</span>
                    <span className="cursor-pointer hover:text-slate-800">Channels</span>
                    <span className="cursor-pointer hover:text-slate-800">Contacts</span>
                </div>
                <div className="flex items-center gap-4">
                    <span>Here is your Smart Chat (Ctrl+Space)</span>
                    <div className="flex gap-3">
                        <span className="cursor-pointer hover:text-slate-800 font-semibold text-blue-500">Need Help?</span>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Setup;
