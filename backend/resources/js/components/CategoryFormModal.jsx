import React, { useState } from 'react';
import { X, UploadCloud } from 'lucide-react';

const CategoryFormModal = ({ isOpen, onClose, onSubmit }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [isActive, setIsActive] = useState(true);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({ name, description, active: isActive });
        // Reset form or let parent unmount and reset state
        setName('');
        setDescription('');
        setIsActive(true);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] animate-fade-in shadow-[0_10px_40px_-10px_rgba(0,0,0,0.3)] border border-slate-200">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white">
                    <h3 className="text-lg font-bold text-slate-800 tracking-tight">Add New Category</h3>
                    <button 
                        type="button"
                        onClick={onClose}
                        className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors outline-none"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 overflow-y-auto bg-white">
                    <form id="categoryForm" onSubmit={handleSubmit} className="space-y-6">
                        
                        {/* Image Upload Dropzone (Visual Placeholder for now) */}
                        {/* <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Category Image</label>
                            <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center text-slate-500 hover:bg-slate-50 hover:border-blue-400 focus-within:border-blue-400 cursor-pointer transition-colors group">
                                <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                    <UploadCloud className="w-6 h-6" />
                                </div>
                                <p className="text-sm font-medium text-slate-700">Click or drag image to upload</p>
                                <p className="text-xs text-slate-400 mt-1">PNG, JPG up to 5MB</p>
                            </div>
                        </div> */}

                        {/* Category Name */}
                        <div>
                            <div className="space-y-1.5 focus-within:relative z-10">
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">Category Name <span className="text-rose-500">*</span></label>
                                <input 
                                    type="text" 
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="e.g. Office Supplies"
                                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-lg focus:ring-1 focus:ring-blue-500 focus:bg-white focus:border-blue-500 px-4 py-2.5 outline-none transition-colors"
                                />
                            </div>
                        </div>

                        {/* Description */}
                        <div className="space-y-1.5 focus-within:relative z-10">
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">Description</label>
                            <textarea 
                                rows="3"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Brief description of this category..."
                                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm rounded-lg focus:ring-1 focus:ring-blue-500 focus:bg-white focus:border-blue-500 px-4 py-2.5 outline-none transition-colors resize-none"
                            ></textarea>
                        </div>

                        {/* Status Toggle - iOS Style */}
                        <div className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl hover:border-slate-200 transition-colors cursor-pointer" onClick={() => setIsActive(!isActive)}>
                            <div>
                                <p className="text-sm font-bold text-slate-800">Active Status</p>
                                <p className="text-xs text-slate-500 mt-0.5">Toggle whether this category is actively used</p>
                            </div>
                            <button
                                type="button"
                                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${isActive ? 'bg-blue-600' : 'bg-slate-300'}`}
                            >
                                <span className="sr-only">Toggle Active Status</span>
                                <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${isActive ? 'translate-x-5' : 'translate-x-0'}`} />
                            </button>
                        </div>

                    </form>
                </div>

                {/* Footer Controls */}
                <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 shrink-0">
                    <button 
                        type="button" 
                        onClick={onClose}
                        className="px-5 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg shadow-sm transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        type="submit" 
                        form="categoryForm"
                        className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm flex items-center gap-2 transition-transform transform hover:scale-[1.02] active:scale-[0.98]"
                    >
                        Submit Category
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CategoryFormModal;
