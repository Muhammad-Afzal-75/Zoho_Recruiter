import React, { useState, useRef, useContext, useMemo, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import JoditEditor from 'jodit-react';
import { HelpCircle, ChevronRight, Search, Info } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useDispatch } from 'react-redux';
import { createTemplate, updateTemplate } from '../redux/emailTemplateSlice';

const EditEmailTemplate = () => {
    const { orgId, id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const dispatch = useDispatch();
    const editor = useRef(null);
    const [content, setContent] = useState('');
    const isEdit = !!id;

    const [formData, setFormData] = useState({
        recordType: '--None--',
        templateName: '',
        storeUnder: 'Public Email Templates',
        from: '--None--',
        subject: '',
        replyTo: '--None--',
        addSignature: false,
        attachmentCategory: 'Applications',
        footer: ''
    });

    const [mergeFields, setMergeFields] = useState({
        module: 'User',
        field: 'None',
        value: ''
    });

    // Fetch template data if editing
    useEffect(() => {
        if (isEdit) {
            const fetchTemplate = async () => {
                try {
                    const response = await fetch(`http://localhost:5000/api/email-templates/single/${id}`);
                    const data = await response.json();
                    setFormData({
                        recordType: data.recordType,
                        templateName: data.templateName,
                        storeUnder: data.storeUnder,
                        from: data.from,
                        subject: data.subject,
                        replyTo: data.replyTo || '--None--',
                        addSignature: data.addSignature || false,
                        attachmentCategory: data.attachmentCategory || 'Applications',
                        footer: data.footer || ''
                    });
                    setContent(data.content);
                } catch (error) {
                    console.error('Error fetching template:', error);
                }
            };
            fetchTemplate();
        }
    }, [isEdit, id]);

    const config = useMemo(() => ({
        readonly: false,
        placeholder: 'Type your message below...',
        height: 400,
        toolbarSticky: false,
        buttons: [
            'bold', 'italic', 'underline', 'strikethrough', '|',
            'font', 'fontsize', '|',
            'brush', 'paragraph', '|',
            'align', 'ul', 'ol', '|',
            'outdent', 'indent', '|',
            'table', 'link', 'image', 'video', '|',
            'undo', 'redo', '|',
            'eraser', 'fullsize'
        ]
    }), []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSave = async () => {
        const templateData = {
            ...formData,
            content,
            orgId,
            createdBy: user?._id
        };

        if (isEdit) {
            await dispatch(updateTemplate({ id, templateData }));
        } else {
            await dispatch(createTemplate(templateData));
        }
        navigate(`/${orgId}/settings/templates`);
    };

    return (
        <div className="flex bg-[#f3f7f9] h-[calc(100vh-50px)] overflow-hidden font-['Outfit']">
            <style dangerouslySetInnerHTML={{
                __html: `
                .zoho-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
                .zoho-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .zoho-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
                .zoho-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
                
                .jodit-container { border: 1px solid #e2e8f0 !important; border-radius: 4px !important; }
                .jodit-status-bar { display: none !important; }
                .jodit-toolbar__box { background: #f8fafc !important; border-bottom: 1px solid #e2e8f0 !important; }
            `}} />

            {/* Sidebar (Same as Modules/Templates List) */}
            <div className="w-[280px] bg-white border-r border-slate-200 flex flex-shrink-0 flex-col overflow-hidden m-5 rounded-xl shadow-sm border border-slate-200">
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
                    <div className="mb-1">
                        <div className="flex items-center gap-2 px-4 py-2 text-[14px] font-bold text-slate-900 cursor-pointer">
                            <span className="text-[10px] text-slate-400">▼</span> Customization
                        </div>
                        <div className="ml-4 border-l-2 border-slate-100 mt-1">
                            {[
                                { name: 'Modules', path: `/${orgId}/modules` },
                                { name: 'Templates', path: `/${orgId}/settings/templates` },
                                { name: 'Hiring Pipeline', path: '#' },
                                { name: 'Customize Home page', path: '#' }
                            ].map(link => (
                                <div
                                    key={link.name}
                                    className={`pl-6 pr-4 py-2 text-[13px] cursor-pointer transition-colors ${link.name === 'Templates' ? 'text-blue-500 font-bold bg-blue-50/50 border-r-4 border-blue-500' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-r-lg'}`}
                                    onClick={() => link.path !== '#' && navigate(link.path)}
                                >
                                    {link.name}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Form Area */}
            <div className="flex-1 bg-white m-5 ml-0 rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden relative">
                {/* Header Tabs */}
                <div className="border-b border-slate-100 px-8 flex-shrink-0 sticky top-0 bg-white z-20">
                    <div className="flex gap-10">
                        <div className="py-4 text-[13px] font-bold text-blue-500 border-b-2 border-blue-500 cursor-pointer">Email Templates</div>
                        <div className="py-4 text-[13px] font-bold text-slate-500 border-b-2 border-transparent hover:text-slate-800 cursor-pointer">Job Templates</div>
                    </div>
                </div>

                {/* Form Content */}
                <div className="flex-1 overflow-y-auto zoho-scrollbar px-10 py-8">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-2">
                            <h2 className="text-[18px] font-bold text-slate-800">{isEdit ? 'Edit Email Template' : 'New Email Template'}</h2>
                            <span className="text-blue-500 text-[12px] cursor-pointer hover:underline">Show Hints</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[12px] text-slate-400 cursor-pointer hover:text-slate-600">
                            <HelpCircle size={16} /> <span className="underline">Help</span>
                        </div>
                    </div>

                    <div className="space-y-4 max-w-[800px]">
                        {/* Form Fields */}
                        <div className="grid grid-cols-[180px_1fr] items-center gap-y-4">
                            <label className="text-[13px] text-slate-600">Record Type</label>
                            <select
                                name="recordType"
                                value={formData.recordType}
                                onChange={handleChange}
                                className="w-[220px] px-3 py-1.5 border border-slate-300 rounded text-[13px] outline-none focus:border-blue-500"
                            >
                                <option>--None--</option>
                                <option>Applications</option>
                                <option>Candidates</option>
                                <option>Job Openings</option>
                                <option>Interviews</option>
                                <option>Assessments</option>
                                <option>Clients</option>
                            </select>

                            <label className="text-[13px] text-slate-600">Template Name</label>
                            <input
                                type="text"
                                name="templateName"
                                value={formData.templateName}
                                onChange={handleChange}
                                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px] outline-none focus:border-blue-500"
                            />

                            <label className="text-[13px] text-slate-600">Store Under</label>
                            <select
                                name="storeUnder"
                                value={formData.storeUnder}
                                onChange={handleChange}
                                className="w-[220px] px-3 py-1.5 border border-slate-300 rounded text-[13px] outline-none focus:border-blue-500"
                            >
                                <option>Public Email Templates</option>
                                <option>Private Email Templates</option>
                            </select>

                            <label className="text-[13px] text-slate-600">From</label>
                            <div className="flex flex-col gap-1">
                                <select
                                    name="from"
                                    value={formData.from}
                                    onChange={handleChange}
                                    className="w-[350px] px-3 py-1.5 border border-slate-300 rounded text-[13px] outline-none focus:border-blue-500"
                                >
                                    <option>--None--</option>
                                    <option value="user_email">{user?.email || "Current User's Email"}</option>
                                    <option value="fairchanceforcrm011@outlook.com">fairchanceforcrm011@outlook.com</option>
                                </select>
                                <div className="p-3 bg-amber-50 border border-amber-100 rounded text-[11px] text-amber-700 mt-1 flex items-start gap-2 max-w-[450px]">
                                    <Info size={14} className="mt-0.5 flex-shrink-0" />
                                    <span>
                                        Mass mails will not be processed if you use free domains. Please use your business email address (Eg: johndoe@companyname.com). <span className="text-blue-500 underline cursor-pointer">Learn More</span>
                                    </span>
                                </div>
                            </div>

                            <label className="text-[13px] text-slate-600">Subject</label>
                            <input
                                type="text"
                                name="subject"
                                value={formData.subject}
                                onChange={handleChange}
                                className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px] outline-none focus:border-blue-500"
                            />

                            <label className="text-[13px] text-slate-600">Reply To</label>
                            <select
                                name="replyTo"
                                value={formData.replyTo}
                                onChange={handleChange}
                                className="w-[220px] px-3 py-1.5 border border-slate-300 rounded text-[13px] outline-none focus:border-blue-500"
                            >
                                <option>--None--</option>
                                <option value="user_email">{user?.email || "Current User's Email"}</option>
                            </select>

                            <label className="text-[13px] text-slate-600">Add Signature</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    name="addSignature"
                                    checked={formData.addSignature}
                                    onChange={handleChange}
                                    className="w-4 h-4 rounded border-slate-300"
                                />
                                <HelpCircle size={14} className="text-slate-400 cursor-pointer" />
                            </div>

                            <label className="text-[13px] text-slate-600">Attach Files</label>
                            <div className="flex items-center gap-2">
                                <span className="text-blue-500 text-[12px] cursor-pointer hover:underline">(more)</span>
                                <input type="file" className="text-[12px] text-slate-500" />
                            </div>

                            <label className="text-[13px] text-slate-600">Attachment Category (Change)</label>
                            <div className="flex items-center gap-2">
                                <button className="px-4 py-1.5 bg-white border border-slate-300 rounded text-[13px] font-medium text-slate-700 hover:bg-slate-50 w-fit">
                                    Add
                                </button>
                                {isEdit && <span className="px-3 py-1 bg-slate-100 rounded text-[12px] text-slate-600 border border-slate-200">{formData.recordType}</span>}
                            </div>
                        </div>

                        {/* Merge Fields Section */}
                        <div className="mt-12 bg-slate-50/50 p-6 border border-slate-200 rounded-lg">
                            <p className="text-[12px] text-slate-500 mb-4 italic">
                                Type your message below. You can insert Zoho Recruit fields to customize the message content.
                            </p>
                            <div className="flex items-end gap-6">
                                <div className="space-y-1.5 flex-1">
                                    <label className="text-[12px] font-bold text-slate-700">Available Merge fields</label>
                                    <select
                                        className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px] outline-none focus:border-blue-500 bg-white"
                                        value={mergeFields.module}
                                        onChange={(e) => setMergeFields(prev => ({ ...prev, module: e.target.value }))}
                                    >
                                        <option>User</option>
                                        <option>Applications</option>
                                        <option>Candidates</option>
                                        <option>Job Openings</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5 flex-1">
                                    <label className="text-[12px] font-bold text-slate-700">Select Field</label>
                                    <select
                                        className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px] outline-none focus:border-blue-500 bg-white"
                                        value={mergeFields.field}
                                        onChange={(e) => {
                                            const val = `\${${mergeFields.module}.${e.target.value}}`;
                                            setMergeFields(prev => ({ ...prev, field: e.target.value, value: val }));
                                        }}
                                    >
                                        <option>None</option>
                                        <option>First Name</option>
                                        <option>Last Name</option>
                                        <option>Email</option>
                                        <option>Phone</option>
                                        <option>Account Manager</option>
                                        <option>Organization Name</option>
                                        <option>Posting Title</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5 flex-2">
                                    <div className="flex items-center gap-1 mb-1.5">
                                        <label className="text-[12px] font-bold text-slate-700">Copy Merge Field value</label>
                                        <HelpCircle size={14} className="text-slate-400" />
                                    </div>
                                    <input
                                        readOnly
                                        value={mergeFields.value}
                                        placeholder="${Module.Field_Name}"
                                        className="w-full px-3 py-1.5 border border-slate-200 rounded text-[13px] bg-slate-100 text-slate-500 outline-none"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Rich Text Editor */}
                        <div className="mt-6 border border-slate-200 rounded-lg overflow-hidden">
                            <JoditEditor
                                ref={editor}
                                value={content}
                                config={config}
                                onBlur={newContent => setContent(newContent)}
                            />
                        </div>
                        <p className="text-[11px] text-slate-400 text-right mt-1">Only the first 300,000 characters will be accepted.</p>

                        {/* Footer Section */}
                        <div className="mt-8 space-y-2 pb-20">
                            <label className="text-[13px] font-bold text-slate-700">Footer</label>
                            <textarea
                                name="footer"
                                value={formData.footer}
                                onChange={handleChange}
                                className="w-full h-24 px-3 py-2 border border-slate-300 rounded text-[13px] outline-none focus:border-blue-500"
                                placeholder="Email footer content..."
                            ></textarea>
                            <div className="flex items-center gap-2">
                                <input type="checkbox" className="w-4 h-4 rounded border-slate-300" id="htmlSource" />
                                <label htmlFor="htmlSource" className="text-[13px] text-slate-600">View HTML Source</label>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sticky Action Footer */}
                <div className="px-10 py-5 border-t border-slate-100 bg-slate-50 flex items-center gap-3 sticky bottom-0 z-20">
                    <button
                        onClick={handleSave}
                        className="px-6 py-2 bg-blue-500 border border-blue-500 rounded text-[13px] font-bold text-white hover:bg-blue-600 shadow-sm transition-all"
                    >
                        Save
                    </button>
                    <button className="px-6 py-2 bg-white border border-slate-300 rounded text-[13px] font-bold text-slate-600 hover:bg-slate-50 shadow-sm transition-all">
                        Preview
                    </button>
                    <button
                        onClick={() => navigate(`/${orgId}/settings/templates`)}
                        className="px-6 py-2 bg-white border border-slate-300 rounded text-[13px] font-bold text-slate-600 hover:bg-slate-50 shadow-sm transition-all"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditEmailTemplate;
