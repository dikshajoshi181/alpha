import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { gsap } from 'gsap';
import './Dashboard.css';

interface Algorithm {
  id: string;
  title: string;
  sub: string;
  icon: string;
  topics: string[];
}

interface CalendarCell {
  date: Date;
  level: number;
}

interface ToastMessage {
  id: string;
  text: string;
  duration: number;
}

const algorithms: Algorithm[] = [
  { id: 'linear', title: 'Linear Search', sub: 'O(n) search', icon: '<i class="fa fa-search"></i>', topics: ['searching'] },
  { id: 'binary', title: 'Binary Search', sub: 'O(log n) search', icon: '<i class="fa fa-magnifying-glass"></i>', topics: ['searching'] },

  { id: 'selection', title: 'Selection Sort', sub: 'Simple sort', icon: '<i class="fa fa-list-ol"></i>', topics: ['sorting'] },
  { id: 'quick', title: 'Quick Sort', sub: 'Partitioning', icon: '<i class="fa fa-bolt"></i>', topics: ['sorting'] },
  { id: 'merge', title: 'Merge Sort', sub: 'Divide & conquer', icon: '<i class="fa fa-arrows-up-down-left-right"></i>', topics: ['sorting'] },
  { id: 'insertion', title: 'Insertion Sort', sub: 'Comparison sort', icon: '<i class="fa fa-arrow-down-short-wide"></i>', topics: ['sorting'] },
  { id: 'bubble', title: 'Bubble Sort', sub: 'Comparison sort', icon: '<i class="fa fa-water"></i>', topics: ['sorting'] },

  { id: 'singly', title: 'Singly', sub: 'Single pointer', icon: '<i class="fa fa-link"></i>', topics: ['linkedlist'] },
  { id: 'doubly', title: 'Doubly', sub: 'Two pointers', icon: '<i class="fa fa-link-slash"></i>', topics: ['linkedlist'] },
  { id: 'circular', title: 'Circular', sub: 'Looped list', icon: '<i class="fa fa-circle-notch"></i>', topics: ['linkedlist'] },

  { id: 'dfs', title: 'DFS', sub: 'Graph traversal', icon: '<i class="fa fa-project-diagram"></i>', topics: ['graph'] },
  { id: 'bfs', title: 'BFS', sub: 'Graph traversal', icon: '<i class="fa fa-network-wired"></i>', topics: ['graph'] },
  { id: 'bellman', title: 'Bellman-Ford', sub: 'Dynamic search', icon: '<i class="fa fa-route"></i>', topics: ['graph'] },
  { id: 'kruskal', title: 'Kruskal\'s', sub: 'Dynamic MST', icon: '<i class="fa fa-tree-city"></i>', topics: ['graph'] },
  { id: 'prim', title: 'Prim\'s', sub: 'Greedy MST', icon: '<i class="fa fa-city"></i>', topics: ['graph'] },
  { id: 'floyd', title: 'Floyd-Warshall', sub: 'Matrix search', icon: '<i class="fa fa-th-large"></i>', topics: ['graph'] },
];

const Dashboard: React.FC = () => {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [progress, setProgress] = useState(42);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [calendarCells, setCalendarCells] = useState<CalendarCell[]>([]);
  const [streakCount, setStreakCount] = useState<number>(0);
  const navigate = useNavigate();
  const { logout, currentUser } = useAuth();
  const [completedSet, setCompletedSet] = useState<Set<string>>(new Set());

  const getKey = (base: string) => {
    const uid = currentUser?.uid;
    return uid ? `${base}:${uid}` : base;
  };
  
  const honeycombRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Login dates and streak
    const todayStr = new Date().toDateString();
    const datesKey = getKey('ag-login-dates');
    const storedDates: string[] = JSON.parse(localStorage.getItem(datesKey) || '[]');
    if (!storedDates.includes(todayStr)) {
      storedDates.push(todayStr);
      localStorage.setItem(datesKey, JSON.stringify(storedDates));
    }

    // Build calendar with activity (last 35 days)
    const days = 35;
    const today = new Date();
    const cells: CalendarCell[] = [];
    const loginSet = new Set(storedDates);
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const hasLogin = loginSet.has(date.toDateString());
      const level = hasLogin ? 2 : 0;
      cells.push({ date, level });
    }
    setCalendarCells(cells);

    // Calculate streak ending today
    const calcStreak = () => {
      let streak = 0;
      const set = new Set(storedDates);
      const cursor = new Date();
      while (true) {
        const key = cursor.toDateString();
        if (set.has(key)) {
          streak += 1;
          cursor.setDate(cursor.getDate() - 1);
        } else {
          break;
        }
      }
      return streak;
    };
    setStreakCount(calcStreak());

    // Animate calendar cells
    if (gsap) {
      gsap.from('.calendar-cell > span', { 
        scale: 0.65, 
        opacity: 0, 
        stagger: 0.02, 
        duration: 0.45, 
        ease: 'back.out(1.1)' 
      });
    }

    // Load saved progress (kept for persistence, not rendered here)
    const savedProgress = Number(localStorage.getItem(getKey('ag-progress'))) || 42;
    setProgress(savedProgress);
    // Load completed algorithms per user
    const compKey = getKey('ag-completed');
    const completed: string[] = JSON.parse(localStorage.getItem(compKey) || '[]');
    setCompletedSet(new Set(completed));
  }, [currentUser]);

  // Gauge removed from UI; progress is persisted and can be shown elsewhere if needed

  const showToast = (text: string, duration: number = 900) => {
    const id = Date.now().toString();
    const newToast: ToastMessage = { id, text, duration };
    setToasts(prev => [...prev, newToast]);
    
    if (gsap) {
      const toastElement = document.querySelector(`[data-toast-id="${id}"]`) as HTMLElement;
      if (toastElement) {
        gsap.fromTo(toastElement, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.26, ease: 'power2.out' });
        setTimeout(() => {
          gsap.to(toastElement, { y: -20, opacity: 0, duration: 0.36, onComplete: () => {
            setToasts(prev => prev.filter(t => t.id !== id));
          }});
        }, duration);
      }
    } else {
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, duration);
    }
  };

  const selectAlgorithm = (algorithmId: string) => {
    setSelectedAlgorithm(algorithmId);
    showToast(`Loading visualizer: ${algorithmId}`, 900);
    // Navigate to route if available
    const routeMap: Record<string, string | null> = {
      linear: '/linear-search',
      binary: '/binary-search',
      selection: '/selection-sort',
      quick: '/quick-sort',
      merge: '/merge-sort',
      insertion: '/insertion-sort',
      bubble: '/bubble-sort',
      dfs: '/dfs',
      bfs: '/bfs',
      bellman: '/bellman-ford',
      floyd: '/floyd-warshall',
      prim: '/prims',
      kruskal: null, // not defined
      singly: '/linked-list',
      doubly: '/linked-list',
      circular: '/linked-list',
    };
    const route = routeMap[algorithmId];
    if (route) navigate(route);
  };

  const handleTopicClick = (topic: string) => {
    if (selectedTopic === topic) {
      setSelectedTopic(null);
    } else {
      setSelectedTopic(topic);
    }
  };

  const handleSearch = (term: string) => {
    setSearchTerm(term);
  };

  const filteredAlgorithms = algorithms.filter(algo => {
    const matchesSearch = !searchTerm || 
      algo.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      algo.sub.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesTopic = !selectedTopic || algo.topics.includes(selectedTopic);
    
    return matchesSearch && matchesTopic;
  });

  const toTitle = (id: string): string => {
    return (id || '').replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="logo">AG</div>
          <div className="title">Algo Graphi-KA</div>
        </div>

        <div className="top-controls">
          <div className="search-wrap">
            <input
              type="search"
              placeholder="Search topics, e.g. merge sort"
              aria-label="Search algorithms"
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchTerm.trim()) {
                  navigate('/visualizer', { state: { query: searchTerm.trim() } });
                }
              }}
            />
            <button
              className="icon-btn"
              aria-label="Search"
              onClick={() => searchTerm.trim() && navigate('/visualizer', { state: { query: searchTerm.trim() } })}
            >
              <i className="fa fa-magnifying-glass"></i>
            </button>
          </div>
          <button className="btn ghost" onClick={() => navigate('/visualizer')}>Visualizer</button>
          <button className="btn primary" onClick={async () => { await logout(); navigate('/login'); }}>Logout</button>
        </div>
      </header>

      <main className="layout">
        <nav className="sidebar" aria-label="Main navigation">
          <h4 className="nav-heading">NAVIGATION</h4>
          <ul className="nav-list">
            <li className="nav-item active" data-route="home">
              <i className="fa fa-house"></i> Home
            </li>
            <li className="nav-item" data-route="dashboard">
              <i className="fa fa-chart-simple"></i> Dashboard
            </li>
            <li className="nav-item" data-route="learn">
              <i className="fa fa-book"></i> Learn
            </li>
          </ul>
        </nav>

        <section className="main-area">
          <div className="hero-card">
            <div className="hero-left">
              <h1>Master DSA Visually</h1>
              <p>Transform complex algorithms into intuitive visual experiences. Learn by seeing, interacting, and experimenting.</p>
              <div className="hero-actions">
                <button className="btn primary">Quick Start</button>
                <button className="btn ghost">How it Works</button>
              </div>
            </div>
            <div className="hero-right">
              <div className="feature-pill">Interactive learning</div>
              <div className="feature-pill">Step-by-step control</div>
              <div className="feature-pill">Build intuition</div>
            </div>
          </div>

          <section className="workspace">
            <div className="canvas-area" aria-live="polite">
              <div className="canvas-header">
                <h2>Pick an Algorithm</h2>
                <p className="canvas-sub">Click a tile to load interactive visualizer</p>
              </div>

              <div ref={honeycombRef} className="honeycomb" aria-label="Algorithm gallery">
                {filteredAlgorithms.map((algo) => (
                  <div key={algo.id} className="honeycomb-row">
                    <button
                      className={`hex topic-${algo.topics[0]}`}
                      data-algo={algo.id}
                      data-active={selectedAlgorithm === algo.id}
                      onClick={() => selectAlgorithm(algo.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          selectAlgorithm(algo.id);
                        }
                      }}
                    >
                      <div className="hex-inner" role="group" aria-label={`${algo.title} tile`}>
                        <div className="icon" dangerouslySetInnerHTML={{ __html: algo.icon }} />
                        <div className="label">{algo.title}</div>
                        <div className="sub">{algo.sub}</div>
                      </div>
                    </button>
                  </div>
                ))}
              </div>

              <div className="canvas-placeholder">
                {selectedAlgorithm ? (
                  <div>
                    <h3 style={{ margin: '0 0 8px' }}>{toTitle(selectedAlgorithm)} Visualizer</h3>
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                      <button className="btn outline" data-action="play" onClick={() => showToast('Running...')}>Play</button>
                      <button className="btn outline" data-action="step" onClick={() => showToast('Stepping...')}>Step</button>
                      <button className="btn outline" data-action="reset" onClick={() => showToast('Reset')}>Reset</button>
                      <button
                        className="btn primary"
                        disabled={selectedAlgorithm ? completedSet.has(selectedAlgorithm) : false}
                        onClick={() => {
                        const routeMap: Record<string, string | null> = {
                          linear: '/linear-search', binary: '/binary-search', selection: '/selection-sort', quick: '/quick-sort', merge: '/merge-sort', insertion: '/insertion-sort', bubble: '/bubble-sort', dfs: '/dfs', bfs: '/bfs', bellman: '/bellman-ford', floyd: '/floyd-warshall', prim: '/prims', kruskal: null, singly: '/linked-list', doubly: '/linked-list', circular: '/linked-list'
                        };
                        const total = Object.values(routeMap).filter(Boolean).length;
                          const compKey = getKey('ag-completed');
                          const progKey = getKey('ag-progress');
                          const completed: string[] = JSON.parse(localStorage.getItem(compKey) || '[]');
                          if (selectedAlgorithm && !completed.includes(selectedAlgorithm)) {
                            const next = [...completed, selectedAlgorithm];
                            localStorage.setItem(compKey, JSON.stringify(next));
                            setCompletedSet(new Set(next));
                            const pct = Math.max(1, Math.round((next.length / total) * 100));
                            localStorage.setItem(progKey, String(pct));
                            setProgress(pct);
                            showToast('Marked complete ✓', 1200);
                          }
                        }}
                      >{selectedAlgorithm && completedSet.has(selectedAlgorithm) ? 'Completed' : 'Mark Complete'}</button>
                    </div>
                    <div style={{
                      minHeight: '220px',
                      borderRadius: '10px',
                      border: '1px dashed rgba(255,255,255,0.03)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--muted)'
                    }}>
                      [Canvas area for {selectedAlgorithm}]
                    </div>
                  </div>
                ) : (
                  <div className="placeholder-sub">Select an algorithm tile to begin</div>
                )}
              </div>
            </div>

            <aside className="right-panel" aria-label="Right tools">
              <section className="panel card problem-set" aria-labelledby="ps-title">
                <div className="panel-header">
                  <h4 id="ps-title">Major Problem Set</h4>
                  <button className="icon-btn small" aria-label="Expand problems">
                    <i className="fa fa-chevron-down"></i>
                  </button>
                </div>
                <ul className="problems" role="list">
                  {['searching', 'sorting', 'linkedlist', 'tree', 'Graph'].map((topic) => (
                    <li
                      key={topic}
                      role="listitem"
                      tabIndex={0}
                      data-topic={topic}
                      className={selectedTopic === topic ? 'selected' : ''}
                      onClick={() => handleTopicClick(topic)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleTopicClick(topic);
                        }
                      }}
                    >
                      {topic}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="panel card calendar-panel" aria-labelledby="ct-title">
                <div className="panel-header">
                  <h4 id="ct-title">Consistency Tracker</h4>
                  <div className="panel-sub">Streak: {streakCount} day{streakCount === 1 ? '' : 's'}</div>
                </div>
                <div className="calendar-grid" aria-hidden="false" role="grid">
                  {calendarCells.map((cell, index) => (
                    <div key={index} className="calendar-cell" data-level={cell.level}>
                      <span title={`${cell.date.toDateString()} — ${cell.level === 0 ? 'No activity' : cell.level === 1 ? 'Low' : cell.level === 2 ? 'Medium' : 'High'}`}></span>
                    </div>
                  ))}
                </div>
                <div>
  <span className="legend low" aria-hidden="true"></span><small>Low</small>
</div>
<div>
  <span className="legend med" aria-hidden="true"></span><small>Medium</small>
</div>
<div>
  <span className="legend high" aria-hidden="true"></span><small>High</small>
</div>

              </section>

              {/* Overall Progress gauge removed as requested */}
            </aside>
          </section>
        </section>
      </main>

      {/* Toast notifications */}
      {toasts.map((toast) => (
        <div
          key={toast.id}
          data-toast-id={toast.id}
          className="toast"
        >
          {toast.text}
        </div>
      ))}
    </div>
  );
};

export default Dashboard;

