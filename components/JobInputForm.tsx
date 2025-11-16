
import React, { useState } from 'react';
import LoadingSpinner from './LoadingSpinner';

interface JobInputFormProps {
    onAnalyze: (jobUrl: string, jobDescription: string, linkedinUrl: string) => void;
    isLoading: boolean;
}

const JobInputForm: React.FC<JobInputFormProps> = ({ onAnalyze, isLoading }) => {
    const [jobUrl, setJobUrl] = useState('');
    const [jobDescription, setJobDescription] = useState('');
    const [linkedinUrl, setLinkedinUrl] = useState('');
    const [urlError, setUrlError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        let isValid = true;
        try {
            new URL(jobUrl);
            setUrlError('');
        } catch (_) {
            setUrlError('Please enter a valid Job Posting URL.');
            isValid = false;
        }

        if (isValid && jobDescription) {
            onAnalyze(jobUrl, jobDescription, linkedinUrl);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label htmlFor="jobUrl" className="block text-sm font-medium text-gray-700 mb-1">
                    Job Posting URL
                </label>
                <input
                    type="url"
                    id="jobUrl"
                    value={jobUrl}
                    onChange={(e) => setJobUrl(e.target.value)}
                    className={`block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm ${urlError ? 'border-red-500' : 'border-gray-300'}`}
                    placeholder="https://www.linkedin.com/jobs/view/..."
                    required
                    aria-describedby="jobUrl-error"
                />
                {urlError && <p id="jobUrl-error" className="text-red-500 text-xs mt-1">{urlError}</p>}
            </div>
            <div>
                <label htmlFor="jobDescription" className="block text-sm font-medium text-gray-700 mb-1">
                    Job Description
                </label>
                <textarea
                    id="jobDescription"
                    rows={8}
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="Paste the full job description here..."
                    required
                />
                <p className="text-xs text-gray-500 mt-1">Pasting the description helps our AI analyze it accurately.</p>
            </div>

            <div className="space-y-4 rounded-lg border border-gray-200 p-4 bg-gray-50">
                <h3 className="text-md font-semibold text-gray-800">Your Profile (Optional)</h3>
                <p className="text-sm text-gray-600">Provide your LinkedIn profile URL to auto-summarize your qualifications.</p>
                <div>
                    <label htmlFor="linkedinUrl" className="block text-sm font-medium text-gray-700 mb-1">
                        LinkedIn Profile URL
                    </label>
                    <input
                        type="url"
                        id="linkedinUrl"
                        value={linkedinUrl}
                        onChange={(e) => setLinkedinUrl(e.target.value)}
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        placeholder="https://www.linkedin.com/in/your-profile"
                    />
                </div>
                <div className="relative">
                    <div className="absolute inset-0 flex items-center" aria-hidden="true">
                        <div className="w-full border-t border-gray-300" />
                    </div>
                    <div className="relative flex justify-center">
                        <span className="bg-gray-50 px-2 text-sm text-gray-500">Or</span>
                    </div>
                </div>
                <button
                    type="button"
                    disabled
                    title="Coming Soon"
                    className="w-full flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-500 bg-white hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed"
                >
                     <svg className="w-5 h-5 mr-2 text-blue-700" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M20.5 2h-17A1.5 1.5 0 002 3.5v17A1.5 1.5 0 003.5 22h17a1.5 1.5 0 001.5-1.5v-17A1.5 1.5 0 0020.5 2zM8 19H5v-9h3v9zM6.5 8.25A1.75 1.75 0 118.25 6.5 1.75 1.75 0 016.5 8.25zM19 19h-3v-4.74c0-1.42-.6-1.93-1.38-1.93-.78 0-1.62.5-1.62 1.93V19h-3v-9h2.9v1.3a3.11 3.11 0 012.7-1.4c1.55 0 3.38 1.02 3.38 4.52V19z"></path>
                    </svg>
                    Connect with LinkedIn (Coming Soon)
                </button>
            </div>

            <div className="flex justify-end pt-2">
                <button
                    type="submit"
                    disabled={isLoading || !jobUrl || !jobDescription}
                    className="inline-flex items-center justify-center px-6 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                    {isLoading ? <LoadingSpinner /> : 'Analyze Job'}
                </button>
            </div>
        </form>
    );
};

export default JobInputForm;
