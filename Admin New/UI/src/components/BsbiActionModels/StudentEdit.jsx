import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from "../../utils/axiosInterceptor";
import { toast } from 'react-toastify';
import { formatDateForInput } from '../../utils/formatDateForInput';

const updateStudent = async ({ formData, id }) => await axiosInstance.patch(`bsbi/students/edit/${id}`, formData)

const StudentEdit = ({ data, setActiveModal }) => {
    const queryClient = useQueryClient()
    const [formData, setFormData] = useState({
        Date_Of_birth: '',
        First_Name: '',
        Surname: '',
        Email_Address: '',
        Mobile: '',
        Location: '',
        Partner: '',
        Application_Name: '',
        Visa_Status: '',
        Sales_Team: ''
    });

    // Initialize form with passed data
    useEffect(() => {
        if (data) {
            setFormData({
                Date_Of_birth: formatDateForInput(data.Date_Of_birth),
                First_Name: data.First_Name || '',
                Surname: data.Surname || '',
                Email_Address: data.Email_Address || '',
                Mobile: data.Mobile || '',
                Location: data.Location || '',
                Partner: data.Partner || '',
                Application_Name: data.Application_Name || '',
                Visa_Status: data.Visa_Status || '',
                Sales_Team: data.Sales_Team || ''
            });
        }
    }, [data]);

    const { mutate: saveStudent, isPending } = useMutation({
        mutationFn: updateStudent,
        onSuccess: () => {
            setActiveModal(null);
            queryClient.invalidateQueries({ queryKey: ['Bsbistudents'] })
            toast.success('Student updated successfully');
        },
        onError: (error) => {
            console.error('Error updating student:', error);
            toast.error(error.response?.data?.message || 'Failed to update student');
        }
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const originalForm = {
        Date_Of_birth: formatDateForInput(data.Date_Of_birth),
        First_Name: data.First_Name || '',
        Surname: data.Surname || '',
        Email_Address: data.Email_Address || '',
        Mobile: data.Mobile || '',
        Location: data.Location || '',
        Partner: data.Partner || '',
        Application_Name: data.Application_Name || '',
        Visa_Status: data.Visa_Status || '',
        Sales_Team: data.Sales_Team || ''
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
                    <h2 className="text-xl font-bold">BSBI Student Edit</h2>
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
                            <label className="block text-sm font-medium text-gray-700">First Name<span className='text-red-600'>*</span>
                            </label>
                            <input
                                type="text"
                                name="First_Name"
                                value={formData.First_Name}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"

                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Last Name<span className='text-red-600'>*</span></label>
                            <input
                                type="text"
                                name="Surname"
                                value={formData.Surname}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"

                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Date of Birth<span className='text-red-600'>*</span></label>
                            <input
                                type="date"
                                name="Date_Of_birth"
                                value={formData.Date_Of_birth}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"

                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Email Address<span className='text-red-600'>*</span></label>
                            <input
                                type="email"
                                name="Email_Address"
                                value={formData.Email_Address}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"

                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Mobile<span className='text-red-600'>*</span></label>
                            <input
                                type="tel"
                                name="Mobile"
                                value={formData.Mobile}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"

                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Location<span className='text-red-600'>*</span></label>
                            <input
                                type="text"
                                name="Location"
                                value={formData.Location}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"

                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Partner<span className='text-red-600'>*</span></label>
                            <input
                                type="text"
                                name="Partner"
                                value={formData.Partner}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"

                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Application Name<span className='text-red-600'>*</span></label>
                            <input
                                type="text"
                                name="Application_Name"
                                value={formData.Application_Name}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"

                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Visa Status<span className='text-red-600'>*</span></label>
                            <input
                                name="Visa_Status"
                                value={formData.Visa_Status}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"

                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Sales Team<span className='text-red-600'>*</span></label>
                            <select
                                name="Sales_Team"
                                value={formData.Sales_Team}
                                onChange={handleChange}
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"

                            >
                                <option value="">Select Status</option>
                                <option value="BD">BD</option>
                                <option value="No Info">No Info</option>
                                <option value="Direct">Direct</option>
                            </select>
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
            </div >
        </div >
    );
};

export default StudentEdit;