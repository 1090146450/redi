import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000';

export const api = {
  // Workflows
  getWorkflows: (workspaceId: string) => 
    axios.get(`${API_BASE_URL}/workflows/${workspaceId}`),
  
  getWorkflow: (workflowId: string) => 
    axios.get(`${API_BASE_URL}/workflows/${workflowId}`),
  
  createWorkflow: (workspaceId: string, name: string, description?: string) => 
    axios.post(`${API_BASE_URL}/workflows`, { workspaceId, name, description }),
  
  updateWorkflow: (workflowId: string, attrs: Partial<any>) => 
    axios.patch(`${API_BASE_URL}/workflows/${workflowId}`, attrs),
  
  deleteWorkflow: (workflowId: string) => 
    axios.delete(`${API_BASE_URL}/workflows/${workflowId}`),
  
  // Versions
  getLatestVersion: (workflowId: string) => 
    axios.get(`${API_BASE_URL}/workflows/${workflowId}/versions/latest`),
  
  createVersion: (workflowId: string, definitionJson: any, createdBy: string) => 
    axios.post(`${API_BASE_URL}/workflows/${workflowId}/versions`, { definitionJson, createdBy }),
  
  // Nodes
  createNode: (workflowVersionId: string, type: string, position_3d: {x:number;y:number;z:number}, configuration?: any) => 
    axios.post(`${API_BASE_URL}/workflows/${workflowVersionId}/nodes`, { type, position_3d, configuration }),
  
  updateNode: (nodeId: string, attrs: Partial<any>) => 
    axios.patch(`${API_BASE_URL}/workflows/nodes/${nodeId}`, attrs),
  
  deleteNode: (nodeId: string) => 
    axios.delete(`${API_BASE_URL}/workflows/nodes/${nodeId}`),
  
  // Edges
  createEdge: (workflowVersionId: string, sourceNodeId: string, targetNodeId: string, label?: string) => 
    axios.post(`${API_BASE_URL}/workflows/${workflowVersionId}/edges`, { sourceNodeId, targetNodeId, label }),
  
  updateEdge: (edgeId: string, attrs: Partial<any>) => 
    axios.patch(`${API_BASE_URL}/workflows/edges/${edgeId}`, attrs),
  
  deleteEdge: (edgeId: string) => 
    axios.delete(`${API_BASE_URL}/workflows/edges/${edgeId}`),
};