import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  Pin,
  Trash2,
  Folder,
  Sparkles,
  Tag,
  LogOut,
  User,
  FileText,
  Clock,
  CheckCircle2,
  Star,
  LayoutGrid,
  List,
  ArrowUpDown,
  X,
  ExternalLink,
  CheckSquare,
  Square,
} from 'lucide-react';
import './Dashboard.css';

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  folder: 'Work' | 'Personal' | 'Ideas';
  tags: string[];
  pinned: boolean;
  accent: 'purple' | 'amber' | 'emerald' | 'neutral';
  updatedAt: string;
  timestamp: number;
  checklist?: ChecklistItem[];
}

const STORAGE_KEY = 'noteflow_dashboard_notes_v1';

const INITIAL_NOTES: NoteItem[] = [
  {
    id: '1',
    title: 'NoteFlow Product Roadmap Q4',
    content:
      'Finalize authentication flows, add markdown shortcuts, and launch real-time cloud sync across tablet and web devices.',
    folder: 'Work',
    tags: ['sprint', 'design'],
    pinned: true,
    accent: 'purple',
    updatedAt: '2 mins ago',
    timestamp: Date.now() - 120000,
    checklist: [
      { id: 'c1', text: 'Complete Login & Signup 3D UI', done: true },
      { id: 'c2', text: 'Upgrade Dashboard workspace', done: true },
      { id: 'c3', text: 'Connect Express + MongoDB APIs', done: false },
    ],
  },
  {
    id: '2',
    title: 'UI Design System Tokens',
    content:
      'Primary electric purple #6C3CE9, deep indigo bezel #2B1B7C, amber highlights #FBBF24, and rounded 18px card geometry with Poppins typography.',
    folder: 'Work',
    tags: ['design', 'ui'],
    pinned: true,
    accent: 'amber',
    updatedAt: '1 hour ago',
    timestamp: Date.now() - 3600000,
  },
  {
    id: '3',
    title: 'Weekend Reading & Book Notes',
    content:
      'Key takeaways from Deep Work: schedule distraction-free blocks every morning and maintain a strict evening shutdown ritual.',
    folder: 'Personal',
    tags: ['books', 'habits'],
    pinned: false,
    accent: 'emerald',
    updatedAt: 'Yesterday',
    timestamp: Date.now() - 86400000,
  },
  {
    id: '4',
    title: 'AI Smart Tagging Feature Idea',
    content:
      'Automatically detect action items, dates, and topic tags whenever a user finishes writing a quick note in the editor.',
    folder: 'Ideas',
    tags: ['ideas', 'ai'],
    pinned: false,
    accent: 'purple',
    updatedAt: '2 days ago',
    timestamp: Date.now() - 172800000,
    checklist: [
      { id: 'c4', text: 'Prototype keyword extractor', done: true },
      { id: 'c5', text: 'Design tag suggestion chips', done: false },
    ],
  },
  {
    id: '5',
    title: 'Weekly Team Sync Agenda',
    content:
      'Review dashboard layout feedback, verify ESLint build checks, and prepare demo build for Friday review.',
    folder: 'Work',
    tags: ['meeting', 'sprint'],
    pinned: false,
    accent: 'neutral',
    updatedAt: '3 days ago',
    timestamp: Date.now() - 259200000,
  },
  {
    id: '6',
    title: 'Desk Setup & Errands',
    content:
      'Cold brew pack, dot-grid notebook refills, and braided USB-C cable for workstation.',
    folder: 'Personal',
    tags: ['personal'],
    pinned: false,
    accent: 'amber',
    updatedAt: '4 days ago',
    timestamp: Date.now() - 345600000,
  },
];

type NavFilter = 'all' | 'pinned' | 'Work' | 'Personal' | 'Ideas';
type SortOption = 'recent' | 'oldest' | 'title';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [notes, setNotes] = useState<NoteItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_NOTES;
    } catch {
      return INITIAL_NOTES;
    }
  });

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeNav, setActiveNav] = useState<NavFilter>('all');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newContent, setNewContent] = useState<string>('');
  const [newFolder, setNewFolder] = useState<'Work' | 'Personal' | 'Ideas'>('Work');
  const [newTagInput, setNewTagInput] = useState<string>('');
  const [newAccent, setNewAccent] = useState<NoteItem['accent']>('purple');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // Ignore storage quota errors
    }
  }, [notes]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setSelectedNoteId(null);
        setIsModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    notes.forEach((n) => n.tags.forEach((t) => tagSet.add(t)));
    return Array.from(tagSet);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const filtered = notes.filter((note) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        note.title.toLowerCase().includes(q) ||
        note.content.toLowerCase().includes(q) ||
        note.tags.some((t) => t.toLowerCase().includes(q));

      const matchesNav =
        activeNav === 'all'
          ? true
          : activeNav === 'pinned'
          ? note.pinned
          : note.folder === activeNav;

      const matchesTag = selectedTag ? note.tags.includes(selectedTag) : true;

      return matchesSearch && matchesNav && matchesTag;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'recent') {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.timestamp - a.timestamp;
      }
      if (sortBy === 'oldest') {
        return a.timestamp - b.timestamp;
      }
      return a.title.localeCompare(b.title);
    });
  }, [notes, searchQuery, activeNav, selectedTag, sortBy]);

  const selectedNote = useMemo(
    () => notes.find((n) => n.id === selectedNoteId) || null,
    [notes, selectedNoteId]
  );

  const togglePin = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setNotes((prev) =>
      prev.map((note) => {
        if (note.id === id) {
          const nextPinned = !note.pinned;
          showToast(nextPinned ? 'Note pinned to top' : 'Note unpinned');
          return { ...note, pinned: nextPinned };
        }
        return note;
      })
    );
  };

  const deleteNote = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setNotes((prev) => prev.filter((note) => note.id !== id));
    if (selectedNoteId === id) setSelectedNoteId(null);
    showToast('Note deleted');
  };

  const toggleChecklistItem = (noteId: string, itemId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotes((prev) =>
      prev.map((note) => {
        if (note.id !== noteId || !note.checklist) return note;
        return {
          ...note,
          updatedAt: 'Just now',
          timestamp: Date.now(),
          checklist: note.checklist.map((item) =>
            item.id === itemId ? { ...item, done: !item.done } : item
          ),
        };
      })
    );
  };

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() && !newContent.trim()) return;

    const parsedTags = newTagInput
      .split(',')
      .map((t) => t.trim().replace(/^#/, '').toLowerCase())
      .filter(Boolean);

    const createdNote: NoteItem = {
      id: Date.now().toString(),
      title: newTitle.trim() || 'Untitled Note',
      content: newContent.trim() || 'No additional notes.',
      folder: newFolder,
      tags: parsedTags.length > 0 ? parsedTags : ['general'],
      pinned: false,
      accent: newAccent,
      updatedAt: 'Just now',
      timestamp: Date.now(),
    };

    setNotes((prev) => [createdNote, ...prev]);
    setNewTitle('');
    setNewContent('');
    setNewTagInput('');
    setNewAccent('purple');
    setIsModalOpen(false);
    showToast('New note created');
  };

  const pinnedCount = notes.filter((n) => n.pinned).length;
  const hasActiveFilters = searchQuery.trim() !== '' || selectedTag !== null || activeNav !== 'all';

  return (
    <div className="dash-page">
      {/* Left Deep Indigo/Purple Sidebar */}
      <aside className="dash-sidebar">
        <div className="sidebar-glow-top" aria-hidden="true" />
        <div className="sidebar-glow-bottom" aria-hidden="true" />

        <div className="sidebar-content">
          <div className="dash-brand">
            <div className="dash-brand-icon">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M7 18V9.5C7 6.73858 9.23858 4.5 12 4.5C14.7614 4.5 17 6.73858 17 9.5V18"
                  stroke="white"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <circle cx="12" cy="13.5" r="2.2" fill="white" />
              </svg>
              <span className="dash-brand-dot" />
            </div>
            <div>
              <span className="dash-brand-name">NoteFlow</span>
              <span className="dash-brand-badge">Pro Workspace</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="sidebar-new-btn"
          >
            <Plus size={16} />
            <span>New Note</span>
          </button>

          <div className="sidebar-section">
            <p className="sidebar-label">Workspace</p>
            <nav className="sidebar-nav">
              <button
                type="button"
                className={`nav-item ${activeNav === 'all' ? 'active' : ''}`}
                onClick={() => setActiveNav('all')}
              >
                <FileText size={15} />
                <span>All Notes</span>
                <span className="nav-count">{notes.length}</span>
              </button>

              <button
                type="button"
                className={`nav-item ${activeNav === 'pinned' ? 'active' : ''}`}
                onClick={() => setActiveNav('pinned')}
              >
                <Star size={15} />
                <span>Pinned</span>
                <span className="nav-count">{pinnedCount}</span>
              </button>
            </nav>
          </div>

          <div className="sidebar-section">
            <p className="sidebar-label">Folders</p>
            <nav className="sidebar-nav">
              {(['Work', 'Personal', 'Ideas'] as const).map((folder) => (
                <button
                  key={folder}
                  type="button"
                  className={`nav-item ${activeNav === folder ? 'active' : ''}`}
                  onClick={() => setActiveNav(folder)}
                >
                  <Folder size={15} />
                  <span>{folder}</span>
                  <span className="nav-count">
                    {notes.filter((n) => n.folder === folder).length}
                  </span>
                </button>
              ))}
            </nav>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-label-row">
              <p className="sidebar-label">Tags</p>
              {selectedTag && (
                <button
                  type="button"
                  onClick={() => setSelectedTag(null)}
                  className="clear-tag-btn"
                >
                  Reset
                </button>
              )}
            </div>
            <div className="sidebar-tags">
              {allTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                  className={`sidebar-tag-pill ${selectedTag === tag ? 'active' : ''}`}
                >
                  #{tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="sidebar-footer-card">
          <div className="user-mini-info" onClick={() => navigate('/profile')}>
            <div className="user-avatar">A</div>
            <div className="user-meta">
              <span className="user-name">Ahmed</span>
              <span className="user-plan">Workspace synced</span>
            </div>
          </div>
          <div className="footer-icon-group">
            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="footer-icon-btn"
              title="Profile Settings"
            >
              <User size={14} />
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="footer-icon-btn logout"
              title="Sign Out"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

      {/* Right Main Content Canvas */}
      <main className="dash-main">
        <header className="dash-topbar">
          <div className="search-box">
            <Search size={15} className="search-icon" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes, tags, or checklists..."
              className="search-input"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="search-clear"
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            ) : (
              <kbd className="kbd-hint">Ctrl K</kbd>
            )}
          </div>

          <div className="topbar-actions">
            <div className="sort-wrapper">
              <ArrowUpDown size={13} className="sort-icon" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="sort-select"
                aria-label="Sort notes"
              >
                <option value="recent">Recent first</option>
                <option value="oldest">Oldest first</option>
                <option value="title">Title (A–Z)</option>
              </select>
            </div>

            <div className="view-toggle">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                aria-label="Grid view"
              >
                <LayoutGrid size={14} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                aria-label="List view"
              >
                <List size={14} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => navigate('/note-editor')}
              className="editor-btn"
            >
              <Sparkles size={14} />
              <span>Full Editor</span>
            </button>
          </div>
        </header>

        <section className="dash-hero">
          <div>
            <div className="breadcrumb-row">
              <span>Workspace</span>
              <span>/</span>
              <span className="breadcrumb-current">
                {activeNav === 'all'
                  ? 'All Notes'
                  : activeNav === 'pinned'
                  ? 'Pinned'
                  : activeNav}
              </span>
            </div>
            <h1 className="dash-title">
              {activeNav === 'all'
                ? 'My Notes'
                : activeNav === 'pinned'
                ? 'Pinned Notes'
                : `${activeNav} Folder`}
            </h1>
          </div>

          <div className="stats-pills">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedTag(null);
                  setActiveNav('all');
                }}
                className="reset-filters-btn"
              >
                <X size={12} /> Clear filters
              </button>
            )}
            <div className="stat-chip">
              <span className="stat-dot purple" />
              <span>{filteredNotes.length} Showing</span>
            </div>
            <div className="stat-chip">
              <span className="stat-dot amber" />
              <span>{pinnedCount} Pinned</span>
            </div>
          </div>
        </section>

        <section className="notes-scroll-area">
          {filteredNotes.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <FileText size={24} color="#6c3ce9" />
              </div>
              <h3>No matching notes found</h3>
              <p>Try adjusting your search or create a fresh note in this view.</p>
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="empty-cta-btn"
              >
                <Plus size={15} /> Create Note
              </button>
            </div>
          ) : (
            <div className={viewMode === 'grid' ? 'notes-grid' : 'notes-list'}>
              {filteredNotes.map((note) => {
                const doneCount = note.checklist?.filter((c) => c.done).length ?? 0;
                const totalCount = note.checklist?.length ?? 0;

                return (
                  <article
                    key={note.id}
                    onClick={() => setSelectedNoteId(note.id)}
                    className={`note-card stripe-${note.accent} ${
                      selectedNoteId === note.id ? 'selected' : ''
                    }`}
                  >
                    <div className="note-card-top">
                      <span className="note-folder-badge">{note.folder}</span>
                      <div className="note-card-actions">
                        <button
                          type="button"
                          onClick={(e) => togglePin(note.id, e)}
                          className={`icon-action-btn ${note.pinned ? 'pinned' : ''}`}
                          title={note.pinned ? 'Unpin note' : 'Pin note'}
                        >
                          <Pin size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => deleteNote(note.id, e)}
                          className="icon-action-btn delete"
                          title="Delete note"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    <h2 className="note-card-title">{note.title}</h2>
                    <p className="note-card-body">{note.content}</p>

                    {note.checklist && totalCount > 0 && (
                      <div className="card-checklist">
                        {note.checklist.slice(0, 2).map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={(e) => toggleChecklistItem(note.id, item.id, e)}
                            className={`checklist-inline-btn ${item.done ? 'done' : ''}`}
                          >
                            {item.done ? (
                              <CheckSquare size={13} className="check-icon done" />
                            ) : (
                              <Square size={13} className="check-icon" />
                            )}
                            <span>{item.text}</span>
                          </button>
                        ))}
                        <div className="checklist-progress-bar">
                          <div
                            className="checklist-progress-fill"
                            style={{ width: `${(doneCount / totalCount) * 100}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="note-card-footer">
                      <div className="note-tags">
                        {note.tags.map((tag) => (
                          <span key={tag} className="note-tag">
                            <Tag size={9} /> {tag}
                          </span>
                        ))}
                      </div>
                      <span className="note-time">
                        <Clock size={10} /> {note.updatedAt}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Slide-Over Quick Preview Drawer */}
      {selectedNote && (
        <aside className="preview-drawer" aria-label="Note preview">
          <div className="drawer-header">
            <span className="note-folder-badge">{selectedNote.folder}</span>
            <div className="drawer-header-actions">
              <button
                type="button"
                onClick={() => togglePin(selectedNote.id)}
                className={`icon-action-btn ${selectedNote.pinned ? 'pinned' : ''}`}
                title="Toggle Pin"
              >
                <Pin size={14} />
              </button>
              <button
                type="button"
                onClick={() => deleteNote(selectedNote.id)}
                className="icon-action-btn delete"
                title="Delete"
              >
                <Trash2 size={14} />
              </button>
              <button
                type="button"
                onClick={() => setSelectedNoteId(null)}
                className="icon-action-btn"
                title="Close preview"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          <div className="drawer-body">
            <h2 className="drawer-title">{selectedNote.title}</h2>
            <p className="drawer-meta">Updated {selectedNote.updatedAt}</p>
            <p className="drawer-content">{selectedNote.content}</p>

            {selectedNote.checklist && selectedNote.checklist.length > 0 && (
              <div className="drawer-checklist-section">
                <h4>Action Items</h4>
                {selectedNote.checklist.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={(e) => toggleChecklistItem(selectedNote.id, item.id, e)}
                    className={`checklist-inline-btn ${item.done ? 'done' : ''}`}
                  >
                    {item.done ? (
                      <CheckSquare size={14} className="check-icon done" />
                    ) : (
                      <Square size={14} className="check-icon" />
                    )}
                    <span>{item.text}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="drawer-tags">
              {selectedNote.tags.map((tag) => (
                <span key={tag} className="note-tag">
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          <div className="drawer-footer">
            <button
              type="button"
              onClick={() => navigate('/note-editor')}
              className="drawer-open-editor-btn"
            >
              <span>Open in Full Editor</span>
              <ExternalLink size={14} />
            </button>
          </div>
        </aside>
      )}

      {/* Quick Create Note Modal */}
      {isModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Note</h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="modal-close"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateNote} className="modal-form">
              <div className="modal-field">
                <label>Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Enter note title..."
                  autoFocus
                />
              </div>

              <div className="modal-field">
                <label>Content</label>
                <textarea
                  rows={4}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Write your thoughts, tasks, or meeting notes..."
                />
              </div>

              <div className="modal-row">
                <div className="modal-field">
                  <label>Folder</label>
                  <select
                    value={newFolder}
                    onChange={(e) =>
                      setNewFolder(e.target.value as 'Work' | 'Personal' | 'Ideas')
                    }
                  >
                    <option value="Work">Work</option>
                    <option value="Personal">Personal</option>
                    <option value="Ideas">Ideas</option>
                  </select>
                </div>

                <div className="modal-field">
                  <label>Tags (comma separated)</label>
                  <input
                    type="text"
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    placeholder="design, sprint"
                  />
                </div>
              </div>

              <div className="modal-field">
                <label>Accent Stripe</label>
                <div className="accent-picker">
                  {(['purple', 'amber', 'emerald', 'neutral'] as const).map((acc) => (
                    <button
                      key={acc}
                      type="button"
                      onClick={() => setNewAccent(acc)}
                      className={`accent-swatch swatch-${acc} ${
                        newAccent === acc ? 'selected' : ''
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="modal-cancel-btn"
                >
                  Cancel
                </button>
                <button type="submit" className="modal-save-btn">
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Subtle Bottom-Right Toast Notification */}
      {toast && (
        <div className="dash-toast" role="status">
          <CheckCircle2 size={14} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};

export default Dashboard;