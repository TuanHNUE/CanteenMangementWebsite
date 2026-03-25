import axiosClient from './axiosClient';

const meetingReportApiService = {
    // GET /api/meeting-reports/history
    getHistory: (params) => {
        return axiosClient.get('/meeting-reports/history', { params });
    },

    // GET /api/meeting-reports/usage
    getUsage: (params) => {
        return axiosClient.get('/meeting-reports/usage', { params });
    },

    // GET /api/meeting-reports/utilization
    getUtilization: (params) => {
        return axiosClient.get('/meeting-reports/utilization', { params });
    },

    // GET /api/meeting-reports/incidents
    getIncidents: (params) => {
        return axiosClient.get('/meeting-reports/incidents', { params });
    },

    // Helper for downloading Excel exports
    // This utilizes the same endpoints but with export=xlsx and responseType: 'blob'
    exportExcel: async (endpoint, params, filename) => {
        try {
            const response = await axiosClient.get(endpoint, {
                params: { ...params, export: 'xlsx' },
                responseType: 'blob',
            });

            // Create blob link to download
            const url = window.URL.createObjectURL(new Blob([response]));
            const link = document.createElement('action');
            link.href = url;
            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        } catch (error) {
            console.error('Lỗi khi xuất file Excel:', error);
            throw error;
        }
    }
};

export default meetingReportApiService;
