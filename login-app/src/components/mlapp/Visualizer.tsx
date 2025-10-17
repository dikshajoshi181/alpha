import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, Loader2 } from 'lucide-react';
import { searchAlgorithm, type AlgorithmData } from './utils/gemini';
import AlgorithmVisualizer from '../ml/AlgorithmVisualizer';
import StepByStepDisplay from '../ml/StepByStepDisplay';
import ComplexityAnalysis from '../ml/ComplexityAnalysis';
import PseudocodeDisplay from '../ml/PseudocodeDisplay';
import AudioExplanation from '../ml/AudioExplanation';
import './Visualizer.css';

interface VisualizerProps {
  initialQuery?: string;
  initialCustomArray?: string;
}

const Visualizer: React.FC<VisualizerProps> = ({ 
  initialQuery = '', 
  initialCustomArray = '' 
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [customArray, setCustomArray] = useState(initialCustomArray);
  const location = useLocation() as { state?: { query?: string } };

  useEffect(() => {
    const q = location?.state?.query;
    if (q && typeof q === 'string') {
      setQuery(q);
    }
  }, [location]);

  useEffect(() => {
    // Auto-run when query set from route state
    if (query && !algorithmData && !loading) {
      // small delay to allow UI ready
      const t = setTimeout(() => handleSearch(), 50);
      return () => clearTimeout(t);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);
  const [loading, setLoading] = useState(false);
  const [algorithmData, setAlgorithmData] = useState<AlgorithmData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);

  const handleSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setAlgorithmData(null);
    setCurrentStep(0);

    try {
      // Create enhanced query with custom array/graph if provided
      let enhancedQuery = query;
      if (customArray.trim()) {
        // Check if it's a graph format (contains - or , with letters)
        if (customArray.includes('-') || /[A-Za-z]/.test(customArray)) {
          // Graph format
          enhancedQuery = `${query} with graph ${customArray}`;
          } else {
          // Array format
          const arrayValues = customArray.split(',').map(val => val.trim()).filter(val => val);
          const numbers = arrayValues.map(val => parseInt(val)).filter(num => !isNaN(num));
          
          if (numbers.length > 0) {
            enhancedQuery = `${query} with array [${numbers.join(', ')}]`;
          }
        }
      }
      
      const data = await searchAlgorithm(enhancedQuery);
      setAlgorithmData(data);
    } catch (err) {
      setError('Failed to fetch algorithm data. Please check your API key and try again.');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="visualizer-container">
      <div className="visualizer-content">
        {/* Search Section */}
        <div className="search-section">
          <div className="search-grid">
            {/* Algorithm Search */}
            <div className="search-input-container">
              <Search className="search-icon" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Algorithm name... (e.g., 'bubble sort', 'quick sort', 'binary search')"
                className="search-input"
                disabled={loading}
              />
            </div>
            
            {/* Custom Array Input */}
            <div className="search-input-container">
              <input
                type="text"
                value={customArray}
                onChange={(e) => setCustomArray(e.target.value)}
                placeholder="Custom data... (e.g., '4,2,3,2,1' for arrays or 'A-B-C-D' for graphs)"
                className="custom-data-input"
                disabled={loading}
              />
            </div>
          </div>
          
          <div className="button-container">
            <button
              onClick={handleSearch}
              disabled={loading || !query.trim()}
              className="search-button"
            >
              {loading ? (
                <Loader2 className="loading-icon" />
              ) : (
                <Search className="search-icon-btn" />
              )}
              {loading ? 'Generating...' : 'Visualize Algorithm'}
            </button>
          </div>

          {/* Example queries */}
          <div className="examples-section">
            <p className="examples-title">Try these examples:</p>
            <div className="examples-container">
              <div className="example-category">
                <p className="category-title">Algorithm Examples:</p>
                <div className="example-buttons">
                  {[
                    'bubble sort',
                    'quick sort', 
                    'merge sort',
                    'insertion sort',
                    'binary search',
                    'linear search',
                    'BFS',
                    'DFS',
                    'Bellman Ford',
                    'Floyd Warshall',
                    'Dijkstra',
                    'Kruskal',
                    'singly linked list',
                    'doubly linked list',
                    'circular linked list'
                  ].map((example) => (
                    <button
                      key={example}
                      onClick={() => setQuery(example)}
                      className="example-button algorithm-example"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="example-category">
                <p className="category-title">Array Examples:</p>
                <div className="example-buttons">
                  {[
                    '4,2,3,2,1',
                    '10,5,8,3,1',
                    '7,3,9,2,5',
                    '1,2,3,4,5',
                    '5,4,3,2,1'
                  ].map((example) => (
                    <button
                      key={example}
                      onClick={() => setCustomArray(example)}
                      className="example-button array-example"
                    >
                      [{example}]
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="example-category">
                <p className="category-title">Graph Examples:</p>
                <div className="example-buttons">
                  {[
                    'A-B-C-D',
                    '1-2-3-4-5',
                    'A-B,A-C,B-D,C-E',
                    '1-2,2-3,3-4,4-1',
                    'A-B-5,A-C-3,B-D-2,C-D-1'
                  ].map((example) => (
                    <button
                      key={example}
                      onClick={() => setCustomArray(example)}
                      className="example-button graph-example"
                    >
                      {example}
                    </button>
                  ))}
                </div>
                <p className="example-note">
                  Adjacency List: {`{nodeA: [1,2], nodeB: [0,3]}`}
                </p>
              </div>
              
              <div className="example-category">
                <p className="category-title">Linked List Examples:</p>
                <div className="example-buttons">
                  {[
                    'singly linked list',
                    'doubly linked list', 
                    'circular linked list',
                    'linked list traversal',
                    'linked list insertion'
                  ].map((example) => (
                    <button
                      key={example}
                      onClick={() => setQuery(example)}
                      className="example-button linkedlist-example"
                    >
                      {example}
                    </button>
                  ))}
                </div>
                <p className="example-note">
                  Nodes: {`[{value: 1, id: "node1"}, {value: 2, id: "node2"}]`}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="error-container">
            <div className="error-message">
              {error}
            </div>
          </div>
        )}

        {/* Algorithm Display */}
        {algorithmData && (
          <div className="algorithm-display">
            {/* Algorithm Header */}
            <div className="algorithm-header">
              <h2 className="algorithm-title">
                {algorithmData.name}
              </h2>
              <p className="algorithm-description">
                {algorithmData.description}
              </p>
            </div>

            {/* Main Content Grid */}
            <div className="algorithm-content-grid">
              {/* Left Column - Visualization */}
              <div className="visualization-column">
                <AlgorithmVisualizer 
                  data={algorithmData.visualizationData}
                  currentStep={currentStep}
                />
                <StepByStepDisplay 
                  steps={algorithmData.steps}
                  currentStep={currentStep}
                  onStepChange={setCurrentStep}
                />
                <div className="box audio-box">
                  <AudioExplanation 
                    algorithmData={algorithmData}
                  />
                </div>
              </div>

              {/* Right Column - Analysis */}
              <div className="analysis-column">
                <div className="box metrics-box">
                  <ComplexityAnalysis 
                    timeComplexity={algorithmData.timeComplexity}
                    spaceComplexity={algorithmData.spaceComplexity}
                  />
                </div>
                <div className="pseudocode-box square-card">
                  <PseudocodeDisplay 
                    pseudocode={algorithmData.pseudocode}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Visualizer;