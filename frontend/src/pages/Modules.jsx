import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, ChevronDown, MoreHorizontal, HelpCircle, Plus, Search, Sparkles } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Modules = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [openDropdown, setOpenDropdown] = useState(null);
    const [expandedSections, setExpandedSections] = useState({
        'General': false,
        'Users and Control': false,
        'Customization': true,
        'Portal Setup': false,
        'Career Website': false,
        'Job Board Hub': false,
        'Marketplace': false,
        'Data Administration': false,
        'Developer Space': false,
        'Telephony': false,
        'Compliance': false,
        'Zia': false
    });
    const [activeLink, setActiveLink] = useState('Modules');

    const categories = [
        'General', 'Users and Control', 'Customization', 'Portal Setup',
        'Career Website', 'Job Board Hub', 'Marketplace', 'Data Administration',
        'Developer Space', 'Telephony', 'Compliance', 'Zia'
    ];

    const modulesData = [
        { id: 1, name: 'Job Openings', singular: 'Job Opening', path: `/${user?.orgId}/edit-layout`, lastModified: '' },
        { name: 'Candidates', displayName: 'Candidates', lastModified: '' },
        { name: 'Applications', displayName: 'Applications', lastModified: '' },
        { name: 'Interviews', displayName: 'Interviews', lastModified: '' },
        { name: 'Clients', displayName: 'Clients', lastModified: '' },
        { name: 'Contacts', displayName: 'Contacts', lastModified: '' },
        { name: 'Reviews', displayName: 'Reviews', lastModified: '' },
        { name: 'Submissions', displayName: 'Submissions', lastModified: '' },
        { name: 'Forecasts', displayName: 'Forecasts', lastModified: '' },
        { name: 'Assessments', displayName: 'Assessments', lastModified: '' },
        { name: 'To-Dos', displayName: 'To-Dos', lastModified: '' },
        { name: 'Events', displayName: 'Events', lastModified: '' },
        { name: 'Calls', displayName: 'Calls', lastModified: '' }
    ];

    const toggleSection = (cat) => {
        setExpandedSections(prev => ({ ...prev, [cat]: !prev[cat] }));
    };

    return (
        <div className="flex bg-[#f3f7f9] h-[calc(100vh-50px)] overflow-hidden font-['Outfit'] p-5 gap-5">
            <style dangerouslySetInnerHTML={{
                __html: `
                .zoho-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
                .zoho-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .zoho-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
                .zoho-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
            `}} />

            {/* Sidebar Card */}
            <div className="w-[280px] bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
                <div className="p-6 pb-4">
                    <h1 className="text-[20px] font-bold text-slate-800 mb-4">Setup</h1>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                        <input
                            type="text"
                            placeholder="Search"
                            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded text-[13px] outline-none focus:border-blue-400 bg-slate-50/50"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto zoho-scrollbar px-2 pb-10">
                    {categories.map((cat) => (
                        <div key={cat} className="mb-1">
                            <div
                                className="flex items-center gap-2 px-4 py-2 text-[14px] font-bold text-slate-900 cursor-pointer hover:bg-slate-50 transition-colors rounded-lg"
                                onClick={() => toggleSection(cat)}
                            >
                                <span className={`text-[10px] text-slate-400 transition-transform ${expandedSections[cat] ? '' : '-rotate-90'}`}>▼</span>
                                {cat}
                            </div>
                            {expandedSections[cat] && cat === 'Customization' && (
                                <div className="ml-4 border-l-2 border-slate-100 mt-1">
                                    {[
                                        { name: 'Modules', path: `/${user?.orgId}/modules` },
                                        { name: 'Templates', path: `/${user?.orgId}/settings/templates` },
                                        { name: 'Hiring Pipeline', path: '#' },
                                        { name: 'Customize Home page', path: '#' }
                                    ].map(link => (
                                        <div
                                            key={link.name}
                                            className={`pl-6 pr-4 py-2 text-[13px] cursor-pointer transition-colors ${link.name === activeLink ? 'text-blue-500 font-bold bg-blue-50/50 border-r-4 border-blue-500' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-r-lg'}`}
                                            onClick={() => {
                                                if (link.path !== '#') {
                                                    navigate(link.path);
                                                }
                                                setActiveLink(link.name);
                                            }}
                                        >
                                            {link.name}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Content Card */}
            <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
                {/* Tabs Header - Fixed at top of card */}
                <div className="border-b border-slate-100 px-8 flex-shrink-0">
                    <div className="flex gap-10">
                        <div className="py-4 text-[13px] font-bold text-blue-500 border-b-2 border-blue-500 cursor-pointer">Modules</div>
                        <div className="py-4 text-[13px] font-bold text-slate-500 border-b-2 border-transparent hover:text-slate-800 cursor-pointer">Attachment Category</div>
                        <div className="py-4 text-[13px] font-bold text-slate-500 border-b-2 border-transparent hover:text-slate-800 cursor-pointer">Note Type</div>
                    </div>
                </div>

                {/* Sub-Header / Search Area - Fixed below tabs */}
                <div className="px-8 py-5 border-b border-white flex-shrink-0">
                    <div className="flex justify-between items-center mb-5">
                        <h2 className="text-[18px] font-bold text-slate-800">List of Modules</h2>
                        <div className="flex items-center gap-1.5 text-[12px] text-slate-400 cursor-pointer hover:text-slate-600">
                            <HelpCircle size={16} /> <span className="underline">Help</span>
                        </div>
                    </div>

                    <div className="flex justify-between items-center">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                            <input
                                type="text"
                                placeholder="Search"
                                className="w-[320px] pl-9 pr-3 py-2 border border-slate-300 rounded text-[13px] outline-none focus:border-blue-400 shadow-sm transition-all"
                            />
                        </div>
                        <div className="flex items-center gap-3">
                            <button className="px-5 py-2 bg-white border border-slate-300 rounded text-[13px] font-bold text-slate-600 hover:bg-slate-50 shadow-sm">
                                Organize Modules
                            </button>
                            <button className="px-5 py-2 bg-[#a9d9fd] border border-[#a9d9fd] rounded text-[13px] font-bold text-white hover:bg-[#91c7f0] flex items-center gap-1.5 shadow-sm">
                                <Plus size={16} /> Create New Module
                            </button>
                        </div>
                    </div>
                </div>

                {/* Table Area - Scrollable */}
                <div className="flex-1 overflow-y-auto zoho-scrollbar px-8 pb-10">
                    <div className="border border-slate-200 rounded-lg overflow-hidden shadow-sm">
                        <table className="w-full border-collapse">
                            <thead className="sticky top-0 z-10">
                                <tr className="bg-slate-50 border-b border-slate-200">
                                    <th className="px-6 py-3.5 text-left text-[13px] font-bold text-slate-900 border-b-2 border-slate-200">Displayed In Tabs As</th>
                                    <th className="px-6 py-3.5 text-left text-[13px] font-bold text-slate-900 border-b-2 border-slate-200">Module Name</th>
                                    <th className="px-6 py-3.5 text-left text-[13px] font-bold text-slate-900 border-b-2 border-slate-200">Last Modified</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {modulesData.map((module, index) => (
                                    <tr key={index} className="hover:bg-slate-50/50 group/tr transition-colors">
                                        <td className="px-6 py-4 text-[14px] group relative">
                                            <div className="flex items-center gap-2">
                                                <Link
                                                    to={module.path || '#'}
                                                    className="text-blue-500 hover:underline no-underline font-medium"
                                                >
                                                    {module.displayName || module.name}
                                                </Link>
                                                <MoreHorizontal
                                                    size={16}
                                                    className="invisible group-hover/tr:visible text-slate-400 cursor-pointer hover:text-slate-600"
                                                    onClick={() => setOpenDropdown(openDropdown === index ? null : index)}
                                                />
                                            </div>

                                            {openDropdown === index && (
                                                <div className="absolute top-4 left-[180px] bg-white border border-slate-200 rounded shadow-xl py-1 w-[200px] z-50 text-slate-700 text-[13px]">
                                                    <div className="px-4 py-2 hover:bg-slate-50 cursor-pointer hover:text-blue-500 border-b border-slate-50">Layout</div>
                                                    <div className="px-4 py-2 hover:bg-slate-50 cursor-pointer hover:text-blue-500 border-b border-slate-50">Module Permission</div>
                                                    <div className="px-4 py-2 hover:bg-slate-50 cursor-pointer hover:text-blue-500">Map Dependency Fields</div>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-[14px] text-slate-600">{module.name}</td>
                                        <td className="px-6 py-4 text-[14px] text-slate-600">{module.lastModified}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Modules;
