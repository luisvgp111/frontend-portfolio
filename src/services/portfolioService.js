import { apiRequest } from "./api";

export function checkHealth() {
    return apiRequest('/api/health');
}

export function getProjects(){
    return apiRequest('/api/projects');
}

export function createTechnology(payload, apiKey){
    return apiRequest('/api/technologies', {
        method: 'POST',
        body: payload,
        apiKey,
    })
}

export function deleteTechnology(id, apiKey) {
        return apiRequest(`/api/technologies/${id}`, {
        method: 'DELETE',
        apiKey,
    });
}

export function updateTechnology(id, payload, apiKey) {
    return apiRequest(`/api/technologies/${id}`, {
        method: 'PATCH',
        body: payload,
        apiKey,
    });
}

export function getTechnologies() {
    return apiRequest('/api/technologies');
}

export function createProject(payload, apiKey) {
    return apiRequest('api/projects', {
        method: 'POST',
        body: payload,
        apiKey
    });
}

export function updateProject(id, payload, apiKey) {
    return apiRequest(`/api/projects/${id}`, {
        method: 'PATCH',
        body: payload,
        apiKey,
    });
}

export function deleteProject(id, apiKey){
    return apiRequest(`/api/projects/${id}`, {
        method: 'DELETE',
        apiKey,
    });
}
