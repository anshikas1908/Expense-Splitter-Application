// API Configuration and Utility Functions
const API_BASE_URL = "http://localhost:8081";

// Get auth token from localStorage
const getAuthToken = () => {
    return localStorage.getItem('token');
};

// Get current user from localStorage
const getCurrentUser = () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
};

// API request helper with authentication
const apiRequest = async (endpoint, options = {}) => {
    const token = getAuthToken();
    const headers = {
        'Content-Type': 'application/json',
        ...(options.headers || {})
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers
    });
    
    if (response.status === 401) {
        // Unauthorized - redirect to login
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'login.html';
        return null;
    }
    
    if (!response.ok && response.status !== 404) {
        try {
            const error = await response.json();
            // Extract the actual error message
            const errorMessage = error.message || error.error || `Request failed with status ${response.status}`;
            throw new Error(errorMessage);
        } catch (parseError) {
            // If JSON parsing fails, throw a generic error
            throw new Error(`Request failed with status ${response.status}`);
        }
    }
    
    return response;
};

// API Endpoints
const API = {
    // Auth endpoints (no token needed)
    login: async (userId, password) => {
        const response = await apiRequest('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ userId, password })
        });
        return response ? await response.json() : null;
    },
    
    signup: async (userId, email, password, name) => {
        const response = await apiRequest('/api/auth/signup', {
            method: 'POST',
            body: JSON.stringify({ userId, email, password, name })
        });
        return response ? await response.json() : null;
    },
    
    // Groups
    getGroups: async () => {
        const response = await apiRequest('/api/groups/my-groups');
        return response ? await response.json() : [];
    },
    
    createGroup: async (groupData) => {
        const response = await apiRequest('/api/groups', {
            method: 'POST',
            body: JSON.stringify(groupData)
        });
        return response ? await response.json() : null;
    },
    
    getGroup: async (groupId) => {
        const response = await apiRequest(`/api/groups/${groupId}`);
        return response ? await response.json() : null;
    },
    
    addMemberToGroup: async (groupId, userId) => {
        const response = await apiRequest(`/api/groups/${groupId}/members`, {
            method: 'POST',
            body: JSON.stringify({ userId })
        });
        return response ? await response.json() : null;
    },
    
    removeMemberFromGroup: async (groupId, userId) => {
        const response = await apiRequest(`/api/groups/${groupId}/members/${userId}`, {
            method: 'DELETE'
        });
        return response ? await response.json() : null;
    },
    
    deleteGroup: async (groupId) => {
        const response = await apiRequest(`/api/groups/${groupId}`, {
            method: 'DELETE'
        });
        return response ? response.status === 204 : false;
    },
    
    // Expenses
    getExpenses: async (groupId = null) => {
        const url = groupId 
            ? `/api/expenses?groupId=${groupId}`
            : '/api/expenses';
        const response = await apiRequest(url);
        return response ? await response.json() : [];
    },
    
    createExpense: async (expenseData) => {
        const response = await apiRequest('/api/expenses', {
            method: 'POST',
            body: JSON.stringify(expenseData)
        });
        return response ? await response.json() : null;
    },
    
    getExpense: async (expenseId) => {
        const response = await apiRequest(`/api/expenses/${expenseId}`);
        return response ? await response.json() : null;
    },
    
    markSplitAsPaid: async (expenseId, userId) => {
        const response = await apiRequest(`/api/expenses/${expenseId}/mark-paid/${userId}`, {
            method: 'POST'
        });
        return response ? await response.json() : null;
    },
    
    deleteExpense: async (expenseId) => {
        const response = await apiRequest(`/api/expenses/${expenseId}`, {
            method: 'DELETE'
        });
        return response ? response.status === 204 : false;
    },
    
    // Statistics
    getStatistics: async () => {
        const response = await apiRequest('/api/statistics');
        return response ? await response.json() : {};
    },
    
    getGroupStatistics: async (groupId) => {
        const response = await apiRequest(`/api/statistics/group/${groupId}`);
        return response ? await response.json() : {};
    },
    
    // User profile
    updateNetBalance: async (balance) => {
        const response = await apiRequest('/api/user/net-balance', {
            method: 'PUT',
            body: JSON.stringify({ balance })
        });
        return response ? await response.json() : null;
    },
    
    getNetBalance: async () => {
        const response = await apiRequest('/api/user/net-balance');
        return response ? await response.json() : {};
    }
};

