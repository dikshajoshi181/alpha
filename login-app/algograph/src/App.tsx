// src/App.tsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './components/contexts/AuthContext';

// Auth Components
import Login from './components/Login';
import Signup from './components/Authentication/Signup';
import Dashboard from './components/Dashboard';

// Algorithm Visualizers
import BFSGraphVisualizer from './components/BFSGraphVisualizer';
import DFSGraphVisualizer from './components/DFSGraphVisualizer';
import BellmanFordVisualizer from './components/BellmanFord';
import FloydWarshall from './components/FloydWarshall';
import Prims from './components/Prims';
import LinearSearchVisualizer from './components/LinearSearchVisualizer';
import BinarySearchVisualizer from './components/BinarySearchVisualizer';
import BubbleSortVisualizer from './components/BubbleSortVisualizer';
import SelectionSortVisualizer from './components/SelectionSortVisualizer';
import InsertionSortVisualizer from './components/InsertionSortVisualizer';
import QuickSortVisualizer from './components/QuickSortVisualizer';
import MergeSortTreeVisualizer from './components/MergeSortTreeVisualizer';
import LinkedListTraversal from './components/LinkedListTraversal';

import './App.css';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { currentUser } = useAuth();
  return currentUser ? <>{children}</> : <Navigate to="/login" />;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { currentUser } = useAuth();
  return !currentUser ? <>{children}</> : <Navigate to="/dashboard" />;
}

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />

        {/* Private Routes */}
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/bfs" element={<PrivateRoute><BFSGraphVisualizer /></PrivateRoute>} />
        <Route path="/dfs" element={<PrivateRoute><DFSGraphVisualizer /></PrivateRoute>} />
        <Route path="/bellman-ford" element={<PrivateRoute><BellmanFordVisualizer /></PrivateRoute>} />
        <Route path="/floyd-warshall" element={<PrivateRoute><FloydWarshall /></PrivateRoute>} />
        <Route path="/prims" element={<PrivateRoute><Prims /></PrivateRoute>} />
        <Route path="/linear-search" element={<PrivateRoute><LinearSearchVisualizer /></PrivateRoute>} />
        <Route path="/binary-search" element={<PrivateRoute><BinarySearchVisualizer /></PrivateRoute>} />
        <Route path="/bubble-sort" element={<PrivateRoute><BubbleSortVisualizer /></PrivateRoute>} />
        <Route path="/selection-sort" element={<PrivateRoute><SelectionSortVisualizer /></PrivateRoute>} />
        <Route path="/insertion-sort" element={<PrivateRoute><InsertionSortVisualizer /></PrivateRoute>} />
        <Route path="/quick-sort" element={<PrivateRoute><QuickSortVisualizer /></PrivateRoute>} />
        <Route path="/merge-sort" element={<PrivateRoute><MergeSortTreeVisualizer /></PrivateRoute>} />
        <Route path="/merge-sort-tree" element={<PrivateRoute><MergeSortTreeVisualizer /></PrivateRoute>} />
        <Route path="/linked-list" element={<PrivateRoute><LinkedListTraversal /></PrivateRoute>} />

        {/* Default Route */}
        <Route path="/" element={<Navigate to="/dashboard" />} />
      </Routes>
    </Router>
  );
};

export default App;
