import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from "../../utils/axiosInterceptor";
import { toast } from 'react-toastify';
import { formatDateForInput } from '../../utils/formatDateForInput';

const updateInterview = async ({ formData, id }) => await axiosInstance.patch(`gisma/students/edit/${id}`, formData)

const InterviewEdit = ({ data, setActiveModal }) => {
    const queryClient = useQueryClient()
    const [formData, setFormData] = useState({
        firstname: '',
        surname: '',
        date_of_birth: '',
        email: '',
    });

    // Initialize form with passed data
    useEffect(() => {
        if (data) {
            setFormData({
                firstname: data.firstname || '',
                surname: data.surname || '',
                date_of_birth: formatDateForInput(data['date of birth']),
                email: data.email || '',
            });
        }
    }, [data]);

    const originalForm = {
        firstname: data.firstname || '',
        surname: data.surname || '',
        date_of_birth: formatDateForInput(data['date of birth']),
        email: data.email || '',
    };

    const { mutate: saveInterview, isPending } = useMutation({
        mutationFn: updateInterview,
        onSuccess: () => {
            setActiveModal(null);
            queryClient.invalidateQueries({ queryKey: ['Gismastudents'] })
            toast.success('Interview details updated successfully');
        },
        onError: (error) => {
            console.error('Error updating interview:', error);
            toast.error(error.response?.data?.message || 'Failed to update interview details');
        }
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (JSON.stringify(originalForm) !== JSON.stringify(formData)) {
            saveStudent({ formData, id: data.Id });
        } else {
            toast.info('No changes to save.');
        }
    };

    return (
        <div className="fixed inset-0 flex justify-center items-center z-50">
            <div
                className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90dvh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Edit Interview Details</h2>
                    <button
                        onClick={() => setActiveModal(null)}
                        className="text-gray-500 hover:text-gray-700"
                        disabled={isPending}
                    >
                        ✕
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">First Name<span className='text-red-600'>*</span></label>
                            <input
                                type="text"
                                name="firstname"
                                value={formData.firstname}
                                onChange={handleChange}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Surname<span className='text-red-600'>*</span></label>
                            <input
                                type="text"
                                name="surname"
                                value={formData.surname}
                                onChange={handleChange}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Date of Birth<span className='text-red-600'>*</span></label>
                            <input
                                type="date"
                                name="date_of_birth"
                                value={formData.date_of_birth}
                                onChange={handleChange}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Email Address<span className='text-red-600'>*</span></label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                required
                            />
                        </div>

                    </div>

                    <div className="flex justify-end space-x-3 pt-4">
                        <button
                            type="button"
                            onClick={() => setActiveModal(null)}
                            className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            disabled={isPending}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400"
                            disabled={isPending || (JSON.stringify(originalForm) === JSON.stringify(formData))}
                        >
                            {isPending ? (
                                <span className="flex items-center">
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Saving...
                                </span>
                            ) : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default InterviewEdit;