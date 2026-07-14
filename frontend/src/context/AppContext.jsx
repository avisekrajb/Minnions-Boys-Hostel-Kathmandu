import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../api';
import toast from 'react-hot-toast';

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);
  const [applications, setApplications] = useState([]);
  const [students, setStudents] = useState([]);
  const [pastStudents, setPastStudents] = useState([]);
  const [error, setError] = useState(null);

  // Load token from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (storedToken) {
      setToken(storedToken);
      
      if (storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setLoading(false);
        } catch (e) {
          console.error('Error parsing stored user:', e);
          localStorage.removeItem('user');
          localStorage.removeItem('token');
          setLoading(false);
        }
      } else {
        loadUser(storedToken);
      }
    } else {
      setLoading(false);
    }
  }, []);

  const loadUser = async (authToken) => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data);
      localStorage.setItem('user', JSON.stringify(res.data));
      setError(null);
    } catch (error) {
      console.error('Load user error:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setToken(null);
      setError('Session expired. Please login again.');
    } finally {
      setLoading(false);
    }
  };

  // Login user
  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.post('/auth/login', { email, password });
      const { token, ...userData } = res.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      
      setToken(token);
      setUser(userData);
      toast.success(`Welcome ${userData.fullName}!`);
      return { success: true, user: userData };
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed. Please check your credentials.';
      setError(message);
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  // Register user
  const register = async (userData) => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('📝 Registering user:', userData);
      console.log('📡 API URL:', api.defaults.baseURL);
      
      const res = await api.post('/auth/register', userData);
      const { token, ...user } = res.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      setToken(token);
      setUser(user);
      toast.success('Account created successfully!');
      return { success: true, user };
    } catch (error) {
      console.error('❌ Registration error:', error);
      console.error('Response:', error.response?.data);
      console.error('Status:', error.response?.status);
      
      let message = 'Registration failed. Please try again.';
      
      if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.code === 'ECONNABORTED') {
        message = 'Connection timeout. Please check your network.';
      } else if (!error.response) {
        message = 'Network error. Please check if the server is running.';
      }
      
      setError(message);
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  // Logout user
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    setUser(null);
    setToken(null);
    setApplications([]);
    setStudents([]);
    setPastStudents([]);
    setError(null);
    
    toast.success('Logged out successfully');
  };

  // Update profile
  const updateProfile = async (data) => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.put('/auth/profile', data);
      const updatedUser = res.data;
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      toast.success('Profile updated successfully');
      return { success: true, user: updatedUser };
    } catch (error) {
      const message = error.response?.data?.message || 'Update failed. Please try again.';
      setError(message);
      toast.error(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  // Fetch user's applications
  const fetchApplications = async () => {
    try {
      setError(null);
      const res = await api.get('/applications/my');
      setApplications(res.data);
      return res.data;
    } catch (error) {
      console.error('Fetch applications error:', error);
      setError('Failed to load applications');
      return [];
    }
  };

  // Create application
  const createApplication = async (data) => {
    try {
      setError(null);
      const res = await api.post('/applications', data);
      setApplications(prev => [res.data, ...prev]);
      toast.success('Application submitted successfully!');
      return { success: true, application: res.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Application failed. Please try again.';
      setError(message);
      toast.error(message);
      return { success: false };
    }
  };

  // Fetch all students (Admin)
  const fetchStudents = async () => {
    if (!user?.isAdmin) return;
    try {
      setError(null);
      const res = await api.get('/students');
      setStudents(res.data);
      return res.data;
    } catch (error) {
      console.error('Fetch students error:', error);
      setError('Failed to load students');
      return [];
    }
  };

  // Fetch past students (Admin)
  const fetchPastStudents = async () => {
    if (!user?.isAdmin) return;
    try {
      setError(null);
      const res = await api.get('/students/past/all');
      setPastStudents(res.data);
      return res.data;
    } catch (error) {
      console.error('Fetch past students error:', error);
      setError('Failed to load past students');
      return [];
    }
  };

  // Fetch all applications (Admin)
  const fetchAllApplications = async () => {
    if (!user?.isAdmin) return;
    try {
      setError(null);
      const res = await api.get('/applications');
      setApplications(res.data);
      return res.data;
    } catch (error) {
      console.error('Fetch all applications error:', error);
      setError('Failed to load applications');
      return [];
    }
  };

  // Update application reply status (Admin)
  const updateApplicationReply = async (id, status) => {
    try {
      setError(null);
      const res = await api.put(`/applications/${id}/reply`, { status });
      setApplications(prev => prev.map(a => a._id === id ? res.data : a));
      toast.success('Reply status updated');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Update failed';
      setError(message);
      toast.error(message);
      return { success: false };
    }
  };

  // Update application (Admin)
  const updateApplication = async (id, data) => {
    try {
      setError(null);
      const res = await api.put(`/applications/${id}`, data);
      setApplications(prev => prev.map(a => a._id === id ? res.data : a));
      toast.success('Application updated');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Update failed';
      setError(message);
      toast.error(message);
      return { success: false };
    }
  };

  // Split application into student profiles (Admin)
  const splitApplication = async (id) => {
    try {
      setError(null);
      const res = await api.post(`/applications/${id}/split`);
      setApplications(prev => prev.map(a => a._id === id ? res.data.application : a));
      toast.success(res.data.message);
      await fetchStudents();
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Split failed';
      setError(message);
      toast.error(message);
      return { success: false };
    }
  };

  // Delete application (Admin)
  const deleteApplication = async (id) => {
    try {
      setError(null);
      await api.delete(`/applications/${id}`);
      setApplications(prev => prev.filter(a => a._id !== id));
      toast.success('Application deleted');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Delete failed';
      setError(message);
      toast.error(message);
      return { success: false };
    }
  };

  // Create student (Admin)
  const createStudent = async (data) => {
    try {
      setError(null);
      const res = await api.post('/students', data);
      setStudents(prev => [res.data.student, ...prev]);
      toast.success('Student added successfully');
      return { success: true, student: res.data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to add student';
      setError(message);
      toast.error(message);
      return { success: false };
    }
  };

  // Update student (Admin)
  const updateStudent = async (id, data) => {
    try {
      setError(null);
      const res = await api.put(`/students/${id}`, data);
      setStudents(prev => prev.map(s => s._id === id ? res.data : s));
      toast.success('Student updated');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Update failed';
      setError(message);
      toast.error(message);
      return { success: false };
    }
  };

  // Update student fees (Admin)
  const updateStudentFees = async (id, fees) => {
    try {
      setError(null);
      const res = await api.put(`/students/${id}/fees`, fees);
      setStudents(prev => prev.map(s => s._id === id ? res.data : s));
      toast.success('Fees updated');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Update failed';
      setError(message);
      toast.error(message);
      return { success: false };
    }
  };

  // Update student paid amount (Admin)
  const updateStudentPaid = async (id, paidAmount) => {
    try {
      setError(null);
      const res = await api.put(`/students/${id}/paid`, { paidAmount });
      setStudents(prev => prev.map(s => s._id === id ? res.data : s));
      toast.success('Paid amount updated');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Update failed';
      setError(message);
      toast.error(message);
      return { success: false };
    }
  };

  // Update student stage (Admin)
  const updateStudentStage = async (id, stage) => {
    try {
      setError(null);
      const res = await api.put(`/students/${id}/stage`, { stage });
      setStudents(prev => prev.map(s => s._id === id ? res.data : s));
      toast.success(`Stage updated to ${stage}`);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Update failed';
      setError(message);
      toast.error(message);
      return { success: false };
    }
  };

  // Archive student (Admin)
  const archiveStudent = async (id) => {
    try {
      setError(null);
      await api.delete(`/students/${id}/archive`);
      setStudents(prev => prev.filter(s => s._id !== id));
      await fetchPastStudents();
      toast.success('Student archived');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Archive failed';
      setError(message);
      toast.error(message);
      return { success: false };
    }
  };

  // Restore student from past (Admin)
  const restoreStudent = async (id) => {
    try {
      setError(null);
      const res = await api.post(`/students/restore/${id}`);
      setPastStudents(prev => prev.filter(s => s._id !== id));
      setStudents(prev => [res.data, ...prev]);
      toast.success('Student restored');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Restore failed';
      setError(message);
      toast.error(message);
      return { success: false };
    }
  };

  // Get student by email (for logged-in user)
  const getMyStudent = async () => {
    try {
      setError(null);
      const res = await api.get('/students/me');
      return res.data;
    } catch (error) {
      console.error('Get my student error:', error);
      if (error.response?.status === 404) {
        return null;
      }
      setError('Failed to load student profile');
      return null;
    }
  };

  // Forgot password
  const forgotPassword = async (email) => {
    try {
      setError(null);
      await api.post('/auth/forgot-password', { email });
      toast.success('Password reset email sent!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to send reset email';
      setError(message);
      toast.error(message);
      return { success: false };
    }
  };

  // Reset password
  const resetPassword = async (token, newPassword) => {
    try {
      setError(null);
      await api.post('/auth/reset-password', { token, newPassword });
      toast.success('Password reset successfully!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to reset password';
      setError(message);
      toast.error(message);
      return { success: false };
    }
  };

  // Clear error
  const clearError = () => {
    setError(null);
  };

  const value = {
    // State
    user,
    setUser,
    loading,
    token,
    applications,
    students,
    pastStudents,
    error,
    setError,
    clearError,
    
    // Auth functions
    login,
    register,
    logout,
    updateProfile,
    forgotPassword,
    resetPassword,
    
    // Application functions
    fetchApplications,
    createApplication,
    fetchAllApplications,
    updateApplicationReply,
    updateApplication,
    splitApplication,
    deleteApplication,
    
    // Student functions
    fetchStudents,
    fetchPastStudents,
    getMyStudent,
    createStudent,
    updateStudent,
    updateStudentFees,
    updateStudentPaid,
    updateStudentStage,
    archiveStudent,
    restoreStudent,
    
    // Helpers
    isAdmin: user?.isAdmin || false,
    isResident: user?.isResident || false,
    isAuthenticated: !!user,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export default AppProvider;