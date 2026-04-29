'use client';

import { ReactFlow, ReactFlowProvider, addEdge, applyEdgeChanges, applyNodeChanges, Connection, Controls, MiniMap, NodeChange, EdgeChange, OnNodesChange, OnEdgesChange, OnConnect, Background } from 'react-flow';
import { useCallback, useMemo, useState } from 'react';

const initialNodes = [
  { id: '1', type: 'input', data: { label: 'Input' }, position: { x: 250, y: 5 } },
  { id: '2', data: { label: 'AI Agent' }, position: { x: 100, y: 100 } },
  { id: '3', data: { label: 'Prompt Template' }, position: { x: 300, y: 200 } },
  { id: '4', data: { label: 'Condition' }, position: { x: 200, y: 300 } },
  { id: '5', type: 'output', data: { label: 'Output' }, position: { x: 400, y: 200 } }
];

const initialEdges = [
  { id: 'e1-2', source: '1', target: '2' },
  { id: 'e2-3', source: '2', target: '3' },
  { id: 'e3-4', source: '3', target: '4' },
  { id: 'e4-5', source: '4', target: '5' }
];

export default function Workflow() {
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);

  const onNodesChange: OnNodesChange = useCallback((changes) => {
    setNodes(nds => applyNodeChanges(changes, nds));
  }, []);

  const onEdgesChange: OnEdgesChange = useCallback((changes) => {
    setEdges(eds => applyEdgeChanges(changes, eds));
  }, []);

  const onConnect: OnConnect = useCallback((connection: Connection) => {
    setEdges(eds => [...eds, { ...connection, id: `e${connection.source}-${connection.target}` }]);
  }, []);

  // Helper to add a new node
  const addNode = (type: string, position: { x: number; y: number }) => {
    const newNode = {
      id: Math.random().toString(36).substr(2, 9),
      type: type === 'input' || type === 'output' ? type : 'default',
      data: { label: `${type.charAt(0).toUpperCase() + type.slice(1)}` },
      position
    };
    setNodes(nds => [...nds, newNode]);
  };

  // Store the current workflow as JSON (for demonstration)
  const workflowDefinition = useMemo(() => ({
    nodes: nodes.map(node => ({
      id: node.id,
      type: node.type,
      data: node.data,
      position: node.position
    })),
    edges: edges.map(edge => ({
      id: edge.id,
      source: edge.source,
      target: edge.target
    }))
  }), [nodes, edges]);

  return (
    <div style={{ height: '100vh', position: 'relative' }}>
      <ReactFlowProvider>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          // Enable zoom and pan
          fitView
          // Add some default UI elements
          // <Controls /> // We'll add our own controls
        >
          <Background />
          <Controls />
          <MiniMap />
        </ReactFlow>
      </ReactFlowProvider>
      <div style={{
        position: 'absolute',
        top: 20,
        right: 20,
        width: 300,
        height: 'max-content',
        maxHeight: '80vh',
        overflowY: 'auto',
        background: 'rgba(0,0,0,0.7)',
        color: 'white',
        padding: 16,
        borderRadius: 8
      }}>
        <h2>Workflow Definition</h2>
        <pre>{JSON.stringify(workflowDefinition, null, 2)}</pre>
        <button 
          onClick={() => {
            // Add a new AI Agent node at a random position
            addNode('AI Agent', { x: Math.random() * 500, y: Math.random() * 500 });
          }}
          style={{
            marginTop: 16,
            padding: '8px 16px',
            background: '#0070f3',
            color: 'white',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer'
          }}
        >
          Add AI Agent Node
        </button>
      </div>
    </div>
  );
}