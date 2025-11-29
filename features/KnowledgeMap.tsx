import React, { useCallback, useEffect, useState } from 'react';
import ReactFlow, { 
  Node, 
  Edge, 
  Controls, 
  Background, 
  useNodesState, 
  useEdgesState, 
  Handle, 
  Position,
  MarkerType
} from 'reactflow';
import { useStore } from '../store';
import { generateKnowledgeMap } from '../services/geminiService';
import { Button, Card, Spinner } from '../components/UIComponents';
import { RefreshCw, Info, AlertTriangle } from 'lucide-react';

// Custom Node Component
const CustomNode = ({ data }: { data: { label: string, mastery: number, description: string } }) => {
  const getBorderColor = (m: number) => {
    if (m > 80) return 'border-green-500';
    if (m > 50) return 'border-yellow-500';
    return 'border-red-500';
  };

  return (
    <div className={`px-4 py-3 shadow-md rounded-lg bg-white border-2 w-48 ${getBorderColor(data.mastery)} text-center`}>
      <Handle type="target" position={Position.Top} className="w-3 h-3 !bg-slate-400" />
      <div className="font-bold text-slate-800 text-sm">{data.label}</div>
      <div className="text-xs text-slate-500 mt-1">Mastery: {data.mastery}%</div>
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 !bg-slate-400" />
    </div>
  );
};

const nodeTypes = { custom: CustomNode };

const KnowledgeMap: React.FC = () => {
  const { currentTopic } = useStore();
  const [loading, setLoading] = useState(false);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<any>(null);

  const fetchMap = useCallback(async () => {
    setLoading(true);
    setSelectedNode(null);
    try {
      const data = await generateKnowledgeMap(currentTopic);
      
      // Transform API data to ReactFlow format
      const flowNodes: Node[] = data.nodes.map((n, index) => ({
        id: n.id,
        type: 'custom',
        position: { x: 250 + (index % 3) * 200, y: 50 + Math.floor(index / 3) * 150 }, // Simple layouting
        data: { label: n.label, mastery: n.masteryLevel, description: n.description },
      }));

      const flowEdges: Edge[] = data.edges.map((e, idx) => ({
        id: `e${idx}`,
        source: e.source,
        target: e.target,
        animated: true,
        markerEnd: { type: MarkerType.ArrowClosed },
        style: { stroke: '#94a3b8' },
      }));

      setNodes(flowNodes);
      setEdges(flowEdges);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [currentTopic, setNodes, setEdges]);

  // Initial load
  useEffect(() => {
    if (nodes.length === 0) fetchMap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onNodeClick = (_: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
  };

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-slate-900">Knowledge Graph: {currentTopic}</h2>
           <p className="text-sm text-slate-500">Visual dependency tree and mastery heat map.</p>
        </div>
        <Button onClick={fetchMap} disabled={loading} className="gap-2">
           {loading ? <Spinner size="sm" /> : <RefreshCw size={16} />} Regenerate
        </Button>
      </div>

      <div className="flex-1 flex gap-4 overflow-hidden relative">
        <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-inner">
           {loading && (
             <div className="absolute inset-0 z-10 bg-white/50 backdrop-blur-sm flex items-center justify-center">
                <Spinner size="lg" />
             </div>
           )}
           <ReactFlow
             nodes={nodes}
             edges={edges}
             onNodesChange={onNodesChange}
             onEdgesChange={onEdgesChange}
             onNodeClick={onNodeClick}
             nodeTypes={nodeTypes}
             fitView
           >
             <Background color="#cbd5e1" gap={16} size={1} />
             <Controls className="bg-white p-1 border border-slate-200 rounded-lg shadow-sm" />
           </ReactFlow>
        </div>

        {/* Node Details Panel */}
        <div className={`w-80 transition-all duration-300 ${selectedNode ? 'translate-x-0' : 'translate-x-full w-0 hidden'}`}>
           {selectedNode && (
             <Card className="h-full border-l-4 border-indigo-500">
               <div className="p-6 space-y-4">
                  <div>
                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Concept</span>
                    <h3 className="text-xl font-bold text-slate-900">{selectedNode.data.label}</h3>
                  </div>
                  
                  <div>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Mastery</span>
                    <div className="mt-1 flex items-center gap-2">
                       <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                             className={`h-full rounded-full ${selectedNode.data.mastery > 50 ? 'bg-green-500' : 'bg-red-500'}`} 
                             style={{width: `${selectedNode.data.mastery}%`}}
                          />
                       </div>
                       <span className="text-sm font-medium">{selectedNode.data.mastery}%</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Description</span>
                    <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                        {selectedNode.data.description}
                    </p>
                  </div>

                  {selectedNode.data.mastery < 50 && (
                      <div className="bg-amber-50 p-3 rounded-lg border border-amber-200 flex gap-2">
                          <AlertTriangle className="text-amber-600 shrink-0" size={18} />
                          <p className="text-xs text-amber-700">This concept is a weak point. We recommend taking a targeted quiz or reviewing the prerequisites.</p>
                      </div>
                  )}

                  <div className="pt-4 flex flex-col gap-2">
                      <Button size="sm" variant="outline">View Resources</Button>
                      <Button size="sm">Practice This Concept</Button>
                  </div>
               </div>
             </Card>
           )}
        </div>
      </div>
    </div>
  );
};

export default KnowledgeMap;
