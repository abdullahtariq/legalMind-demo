const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '');
export const getApiBaseUrl = () => apiBaseUrl;
export const getAuthHeaders = async (getAccessToken) => {
    const token = await getAccessToken();
    return {
        Authorization: `Bearer ${token}`,
    };
};
