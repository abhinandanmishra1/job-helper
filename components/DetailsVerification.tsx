
import React, { useState, useEffect } from 'react';
import { JobDetails } from '../types';
import LoadingSpinner from './LoadingSpinner';

interface DetailsVerificationProps {
    details: JobDetails;
    initialProfile: string;
    onGenerate: (details: JobDetails, userProfile: string) => void;
    isLoading: boolean;
    onBack: () => void;
}

const DetailsVerification: React.FC<DetailsVerificationProps> = ({ details, initialProfile, onGenerate, isLoading, onBack }) => {
    const [editedDetails, setEditedDetails] = useState<JobDetails>(details);
    const [userProfile, setUserProfile] = useState(initialProfile);

    useEffect(() => {
        setEditedDetails(details);
    }, [details]);
    
    useEffect(() => {
        setUserProfile(initialProfile);
    }, [initialProfile]);

    const handleDetailChange = (field: keyof JobDetails, value: string | string[]) => {
        setEditedDetails(prev => ({ ...prev, [field]: value }));
    };

    const handleAddSkill = (skill: string) => {
        if (skill && !editedDetails.skills.includes(skill)) {
            handleDetailChange('skills', [...editedDetails.skills, skill]);
        }
    };

    const handleRemoveSkill = (skillToRemove: string) => {
        handleDetailChange('skills', editedDetails.skills.filter(skill => skill !== skillToRemove));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onGenerate(editedDetails, userProfile);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            <div className="p-4 bg-blue-50 border-l-4 border-blue-400 text-blue-800 rounded-r-lg">
                <p className="font-semibold">AI Analysis Complete!</p>
                <p className="text-sm">Please review the extracted details and your profile summary. Edit as needed.</p>
            </div>
            
            <div className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Required Skills</label>
                    <div className="flex flex-wrap gap-2">
                        {editedDetails.skills.map(skill => (
                            <span key={skill} className="flex items-center bg-gray-200 text-gray-800 text-sm font-medium px-2.5 py-1 rounded-full">
                                {skill}
                                <button type="button" onClick={() => handleRemoveSkill(skill)} className="ml-2 text-gray-500 hover:text-gray-800" aria-label={`Remove ${skill}`}>
                                    &times;
                                </button>
                            </span>
                        ))}
                    </div>
                </div>

                <div>
                    <label htmlFor="experience" className="block text-sm font-medium text-gray-700 mb-1">Years of Experience</label>
                    <input
                        id="experience"
                        type="text"
                        value={editedDetails.experience}
                        onChange={(e) => handleDetailChange('experience', e.target.value)}
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                </div>

                <div>
                    <label htmlFor="education" className="block text-sm font-medium text-gray-700 mb-1">Education</label>
                    <input
                        id="education"
                        type="text"
                        value={editedDetails.education}
                        onChange={(e) => handleDetailChange('education', e.target.value)}
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                </div>

                <div>
                    <label htmlFor="userProfile" className="block text-sm font-medium text-gray-700 mb-1">Your Key Qualifications</label>
                     <textarea
                        id="userProfile"
                        rows={5}
                        value={userProfile}
                        onChange={(e) => setUserProfile(e.target.value)}
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        placeholder="Briefly summarize your experience and skills that match this job. e.g., 'Experienced full-stack developer with 5 years in React and Node.js, specializing in building scalable fintech applications.'"
                        required
                    />
                     {initialProfile && <p className="text-xs text-gray-500 mt-1">This summary was pre-filled based on your LinkedIn profile.</p>}
                </div>
            </div>

            <div className="flex justify-between items-center pt-4">
                 <button
                    type="button"
                    onClick={onBack}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                    Back
                </button>
                <button
                    type="submit"
                    disabled={isLoading || !userProfile}
                    className="inline-flex items-center justify-center px-6 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                    {isLoading ? <LoadingSpinner /> : 'Generate Message'}
                </button>
            </div>
        </form>
    );
};

export default DetailsVerification;
