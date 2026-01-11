import React, { useState, useRef, useContext, useMemo, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import JoditEditor from 'jodit-react';
import { HelpCircle, ChevronRight, Search, Info } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useDispatch } from 'react-redux';
import { createJobTemplate } from '../redux/jobTemplateSlice';

const EditJobTemplate = () => {
    const { orgId, id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const dispatch = useDispatch();
    const isEdit = !!id;

    const [formData, setFormData] = useState({
        templateName: '',
        industry: '--None--',
        content: {
            jobTitle: '',
            department: '',
            jobDescription: '',
            requirementsAndSkills: ''
        }
    });

    // Fetch if editing (logic simplified for now)

    const config = useMemo(() => ({
        readonly: false,
        height: 300,
        toolbarSticky: false,
        buttons: ['bold', 'italic', 'underline', 'strikethrough', 'brush', 'paragraph', 'align', 'ul', 'ol', 'link', 'image', 'undo', 'redo']
    }), []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'templateName' || name === 'industry') {
            setFormData(prev => ({ ...prev, [name]: value }));
        } else {
            setFormData(prev => ({
                ...prev,
                content: { ...prev.content, [name]: value }
            }));
        }
    };

    const handleSave = async () => {
        const templateData = {
            ...formData,
            orgId,
            createdBy: user?._id
        };

        await dispatch(createJobTemplate(templateData));
        navigate(`/${orgId}/settings/templates`);
    };

    return (
        <div className="flex bg-[#f3f7f9] h-[calc(100vh-50px)] overflow-hidden font-['Outfit']">
            {/* Sidebar (Reuse from Templates) */}
            <div className="w-[280px] bg-white border-r border-slate-200 flex flex-shrink-0 flex-col overflow-hidden m-5 rounded-xl shadow-sm">
                <div className="p-6">
                    <h1 className="text-[20px] font-bold text-slate-800 mb-4">Setup</h1>
                    <div className="text-blue-500 font-bold bg-blue-50/50 p-2 rounded">Job Templates</div>
                </div>
            </div>

            <div className="flex-1 bg-white m-5 ml-0 rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
                <div className="border-b border-slate-100 px-8 py-4 flex-shrink-0">
                    <h2 className="text-[18px] font-bold text-slate-800">{isEdit ? 'Edit Job Template' : 'New Job Template'}</h2>
                </div>

                <div className="flex-1 overflow-y-auto px-10 py-8 space-y-6">
                    <div className="grid grid-cols-[180px_1fr] items-center gap-y-4">
                        <label className="text-[13px] text-slate-600">Template Name</label>
                        <input
                            name="templateName"
                            value={formData.templateName}
                            onChange={handleChange}
                            className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px] outline-none"
                        />

                        <label className="text-[13px] text-slate-600">Industry</label>
                        <select
                            name="industry"
                            value={formData.industry}
                            onChange={handleChange}
                            className="w-[220px] px-3 py-1.5 border border-slate-300 rounded text-[13px]"
                        >
                            <option>--None--</option>
                            <option>Finance</option>
                            <option>Healthcare</option>
                            <option>Childcare</option>
                            <option>Technology</option>
                        </select>

                        <label className="text-[13px] text-slate-600">Job Title</label>
                        <input
                            name="jobTitle"
                            value={formData.content.jobTitle}
                            onChange={handleChange}
                            className="w-full px-3 py-1.5 border border-slate-300 rounded text-[13px]"
                        />
                    </div>

                    <div className="space-y-4">
                        <label className="text-[14px] font-bold text-slate-700">Job Description</label>
                        <JoditEditor
                            value={formData.content.jobDescription}
                            config={config}
                            onBlur={newContent => setFormData(p => ({ ...p, content: { ...p.content, jobDescription: newContent } }))}
                        />
                    </div>

                    <div className="space-y-4">
                        <label className="text-[14px] font-bold text-slate-700">Requirements and Skills</label>
                        <JoditEditor
                            value={formData.content.requirementsAndSkills}
                            config={config}
                            onBlur={newContent => setFormData(p => ({ ...p, content: { ...p.content, requirementsAndSkills: newContent } }))}
                        />
                    </div>
                </div>

                <div className="px-10 py-5 border-t border-slate-100 bg-slate-50 flex items-center gap-3">
                    <button onClick={handleSave} className="px-6 py-2 bg-blue-500 rounded text-[13px] font-bold text-white hover:bg-blue-600 transition-all">Save</button>
                    <button onClick={() => navigate(-1)} className="px-6 py-2 bg-white border border-slate-300 rounded text-[13px] font-bold text-slate-600 hover:bg-slate-50 transition-all">Cancel</button>
                </div>
            </div>
        </div>
    );
};

export default EditJobTemplate;
