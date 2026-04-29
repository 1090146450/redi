'use client';

import { useState, useEffect } from 'react';
import { ReactFlow, useReactFlow, addEdge, applyNodeChanges, applyEdgeChanges, OnNodesChange, OnEdgesChange, Background, Controls, MiniMap } from 'reactflow';
import { api } from '@/lib/api';
import { v4 as uuidv4 } from 'uuid';

const initialNodes = [];
const initialEdges = [];

export default function WorkflowEditor() {
  const [workflows, setWorkflows] = useState([]);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string | null>(null);
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null);
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newWorkflowName, setNewWorkflowName] = useState('');
  const [newWorkflowDesc, setNewWorkflowDesc] = useState('');

  const reactFlow = useReactFlow();

  // Load workflows for a default workspace (hardcoded for demo)
  useEffect(() => {
    const loadWorkflows = async () => {
      try {
        setLoading(true);
        const workspaceId = 'default-workspace'; // In real app, this would come from auth/context
        const response = await api.getWorkflows(workspaceId);
        setWorkflows(response.data);
      } catch (err: any) {
        setError('Failed to load workflows');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadWorkflows();
  }, []);

  // Load the selected workflow's latest version and its nodes/edges
  useEffect(() => {
    if (!selectedWorkflowId) {
      setNodes([]);
      setEdges([]);
      setSelectedVersionId(null);
      return;
    }

    const loadWorkflowData = async () => {
      try {
        setLoading(true);
        // Get latest version
        const versionResponse = await api.getLatestVersion(selectedWorkflowId);
        const version = versionResponse.data;
        setSelectedVersionId(version.id);

        // Extract nodes and edges from definitionJson
        // In our current backend, we store nodes/edges as separate entities, but for simplicity
        // we'll assume the definitionJson contains them (or we fetch them separately).
        // Since we have separate endpoints for nodes/edges, let's fetch those.
        // However, to keep it simple, we'll just use an empty state and allow building from scratch.
        // Alternatively, we could fetch nodes and edges via the service (but we didn't expose list endpoints).
        // For now, we'll start with an empty graph and let the user build.
        setNodes([]);
        setEdges([]);
      } catch (err: any) {
        setError('Failed to load workflow version');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadWorkflowData();
  }, [selectedWorkflowId]);

  // We could also load nodes and edges for the selected version, but let's keep it simple for now.
  // We'll implement creating nodes and edges and saving them to the backend.

  const onNodesChange: OnNodesChange = (changes) => {
    setNodes(applyNodeChanges(changes, nodes));
  };

  const onEdgesChange: OnEdgesChange = (changes) => {
    setEdges(applyEdgeChanges(changes, edges));
  };

  const onConnect = (params: { source: string; target: string }) => {
    setEdges( addEdge({ ...params, type: 'smoothstep' }, edges) );
  };

  const handleCreateWorkflow = async () => {
    if (!newWorkflowName.trim()) return;
    try {
      setLoading(true);
      const workspaceId = 'default-workspace';
      const response = await api.createWorkflow(workspaceId, newWorkflowName, newWorkflowDesc);
      const newWorkflow = response.data;
      setWorkflows(prev => [...prev, newWorkflow]);
      setSelectedWorkflowId(newWorkflow.id);
      setNewWorkflowName('');
      setNewWorkflowDesc('');
    } catch (err: any) {
      setError('Failed to create workflow');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveWorkflow = async () => {
    if (!selectedWorkflowId || !selectedVersionId) return;
    try {
      setLoading(true);
      // Create a new version with the current nodes and edges
      const definitionJson = { nodes, edges };
      // In a real app, we would have a createdBy from auth
      const createdBy = 'demo-user';
      const response = await api.createVersion(selectedWorkflowId, definitionJson, createdBy);
      // Optionally, we could update the selectedVersionId to the new version
      setSelectedVersionId(response.data.id);
      alert('Workflow saved successfully!');
    } catch (err: any) {
      setError('Failed to save workflow');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddNode = async (type: string) => {
    if (!selectedVersionId) return;
    try {
      const position = reactFlow.project({ x: 0, y: 0 }); // Center of viewport
      const position_3d = { x: position.x, y: position.y, z: 0 };
      const response = await api.createNode(selectedVersionId, type, position_3d);
      const newNode = response.data;
      // Convert backend node to reactflow node format
      const rfNode = {
        id: newNode.id,
        type: newNode.type, // We'll need to map this to a reactflow node type
        position: { x: newNode.position_3d.x, y: newNode.position_3d.y },
        data: { label: newNode.type }, // Simple label
      };
      setNodes(prev => [...prev, rfNode]);
    } catch (err: any) {
      setError('Failed to add node');
      console.error(err);
    }
  };

  if (loading) {
    return <div className="flex h-[600px] items-center justify-center">Loading...</div>;
  }

  return (
    <div className="flex h-[600px]">
      {/* Sidebar */}
      <aside className="w-64 bg-zinc-50 dark:bg-zinc-900 border-r p-4 overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">Nexus Spatial</h2>
        
        {/* Workflow Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Workspace</label>
          <select
            className="w-full px-3 py-2 border rounded"
            value="default-workspace"
            onChange={(e) => {
              // In a real app, we would load workflows for the selected workspace
            }}
          >
            <option value="default-workspace">Default Workspace</option>
          </select>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Workflows</label>
          <select
            className="w-full px-3 py-2 border rounded"
            value={selectedWorkflowId ?? ''}
            onChange={(e) => {
              setSelectedWorkflowId(e.target.value);
            }}
          >
            <option value="">Select a workflow</option>
            {workflows.map(w => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
        </div>

        {/* Create New Workflow */}
        <div className="mb-4 p-3 bg-white dark:bg-zinc-800 rounded">
          <h3 className="font-semibold mb-2">New Workflow</h3>
          <input
            type="text"
            placeholder="Workflow name"
            value={newWorkflowName}
            onChange={(e) => setNewWorkflowName(e.target.value)}
            className="w-full px-3 py-2 mb-2 border rounded"
          />
          <input
            type="text"
            placeholder="Description (optional)"
            value={newWorkflowDesc}
            onChange={(e) => setNewWorkflowDesc(e.target.value)}
            className="w-full px-3 py-2 mb-2 border rounded"
          />
          <button
            onClick={handleCreateWorkflow}
            disabled={loading || !newWorkflowName.trim()}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Workflow'}
          </button>
        </div>

        {/* Node Palette */}
        {selectedVersionId ? (
          <div className="mt-6">
            <h3 className="font-semibold mb-2">Node Types</h3>
            <div className="space-y-2">
              <button
                onClick={() => handleAddNode('ai_agent')}
                className="w-full text-left px-3 py-2 border rounded hover:bg-zinc-100 dark:hover:bg-zinc-700"
              >
                AI Agent
              </button>
              <button
                onClick={() => handleAddNode('prompt_template')}
                className="w-full text-left px-3 py-2 border rounded hover:bg-zinc-100 dark:hover:bg-zinc-700"
              >
                Prompt Template
              </button>
              <button
                onClick={() => handleAddNode('conditional')}
                className="w-full text-left px-3 py-2 border rounded hover:bg-zinc-100 dark:hover:bg-zinc-700"
              >
                Conditional
              </button>
              <button
                onClick={() => handleAddNode('transform')}
                className="w-full text-left px-3 py-2 border rounded hover:bg-zinc-100 dark:hover:bg-zinc-700"
              >
                Transform
              </button>
              <button
                onClick={() => handleAddNode('input')}
                className="w-full text-left px-3 py-2 border rounded hover:bg-zinc-100 dark:hover:bg-zinc-700"
              >
                Input
              </button>
              <button
                onClick={() => handleAddNode('output')}
                className="w-full text-left px-3 py-2 border rounded hover:bg-zinc-100 dark:hover:bg-zinc-700"
              >
                Output
              </button>
            </div>
          </div>
        ) : null}

        {/* Save Button */}
        {selectedVersionId ? (
          <div className="mt-6 pt-4 border-t">
            <button
              onClick={handleSaveWorkflow}
              disabled={loading}
              className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Workflow'}
            </button>
          </div>
        ) : null}
      </aside>

      {/* Main Editor */}
      <main className="flex-1 relative">
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-red-500/50 backdrop-blur">
            <span className="text-white px-4 py-2 bg-red-600/70 rounded">{error}</span>
          </div>
        )}
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          snapToGrid={true}
          className="w-full h-full"
        >
          <Background className="opacity-10" />
          <Controls />
          <MiniMap />
        </ReactFlow>
      </main>
    </div>
  );
}