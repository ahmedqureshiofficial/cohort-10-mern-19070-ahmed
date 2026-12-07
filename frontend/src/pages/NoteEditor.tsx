import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Pin,
  Trash2,
  Folder,
  Tag,
  CheckSquare,
  Square,
  Plus,
  X,
  Bold,
  Italic,
  List,
  Heading2,
  Quote,
  Code,
  Sparkles,
  CheckCircle2,
  Clock,
  FileText,
} from 'lucide-react';
import './NoteEditor.css';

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

export const NoteEditor: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('id');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [allNotes, setAllNotes] = useState<NoteItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [noteId, setNoteId] = useState<string>(() => editId || Date.now().toString());
  const existingNote = allNotes.find((n) => n.id === editId);

  const [title, setTitle] = useState<string>(existingNote?.title || '');
  const [content, setContent] = useState<string>(existingNote?.content || '');
  const [folder, setFolder] = useState<'Work' | 'Personal' | 'Ideas'>(
    existingNote?.folder || 'Work'
  );
  const [accent, setAccent] = useState<NoteItem['accent']>(
    existingNote?.accent || 'purple'
  );
  const [pinned, setPinned] = useState<boolean>(existingNote?.pinned || false);
  const [tags, setTags] = useState<string[]>(existingNote?.tags || ['draft']);
  const [tagInput, setTagInput] = useState<string>('');

  const [checklist, setChecklist] = useState<ChecklistItem[]>(
    existingNote?.checklist || []
  );
  const [newTaskText, setNewTaskText] = useState<string>('');

  const [saveStatus, setSaveStatus] = useState<'saved' | 'unsaved' | 'saving'>('saved');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  const handleSelectNote = (note: NoteItem) => {
    setNoteId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setFolder(note.folder);
    setAccent(note.accent);
    setPinned(note.pinned);
    setTags(note.tags);
    setChecklist(note.checklist || []);
    setSaveStatus('saved');
  };

  const handleStartBlankNote = () => {
    const freshId = Date.now().toString();
    setNoteId(freshId);
    setTitle('');
    setContent('');
    setFolder('Work');
    setAccent('purple');
    setPinned(false);
    setTags(['notes']);
    setChecklist([]);
    setSaveStatus('unsaved');
  };

  const handleSaveNote = () => {
    setSaveStatus('saving');

    const updatedNote: NoteItem = {
      id: noteId,
      title: title.trim() || 'Untitled Note',
      content: content.trim() || 'Empty note.',
      folder,
      tags: tags.length > 0 ? tags : ['general'],
      pinned,
      accent,
      updatedAt: 'Just now',
      timestamp: Date.now(),
      checklist: checklist.length > 0 ? checklist : undefined,
    };

    const exists = allNotes.some((n) => n.id === noteId);
    const nextNotes = exists
      ? allNotes.map((n) => (n.id === noteId ? updatedNote : n))
      : [updatedNote, ...allNotes];

    setAllNotes(nextNotes);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextNotes));
    } catch {
      // Ignore storage errors
    }

    setTimeout(() => {
      setSaveStatus('saved');
      showToast('Note saved to workspace');
    }, 250);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSaveNote();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleDeleteNote = () => {
    const nextNotes = allNotes.filter((n) => n.id !== noteId);
    setAllNotes(nextNotes);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextNotes));
    } catch {
      // Ignore storage errors
    }
    navigate('/dashboard');
  };

  const insertFormat = (prefix: string, suffix = '') => {
    const el = textareaRef.current;
    if (!el) return;

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.substring(start, end) || 'text';
    const nextContent =
      content.substring(0, start) + prefix + selected + suffix + content.substring(end);

    setContent(nextContent);
    setSaveStatus('unsaved');

    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    }, 0);
  };

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const cleaned = tagInput.trim().replace(/^#/, '').toLowerCase();
      if (cleaned && !tags.includes(cleaned)) {
        setTags([...tags, cleaned]);
        setSaveStatus('unsaved');
      }
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
    setSaveStatus('unsaved');
  };

  const handleAddChecklistItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    setChecklist([
      ...checklist,
      { id: Date.now().toString(), text: newTaskText.trim(), done: false },
    ]);
    setNewTaskText('');
    setSaveStatus('unsaved');
  };

  const toggleChecklist = (id: string) => {
    setChecklist(
      checklist.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
    setSaveStatus('unsaved');
  };

  const removeChecklist = (id: string) => {
    setChecklist(checklist.filter((item) => item.id !== id));
    setSaveStatus('unsaved');
  };

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const charCount = content.length;

  return (
    <div className="editor-page">
      {/* Left Deep Indigo Quick-Switch Rail */}
      <aside className="editor-sidebar">
        <div className="editor-sidebar-top">
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="back-dash-btn"
          >
            <ArrowLeft size={15} />
            <span>Back to Dashboard</span>
          </button>

          <button
            type="button"
            onClick={handleStartBlankNote}
            className="new-blank-btn"
          >
            <Plus size={15} />
            <span>New Blank Note</span>
          </button>

          <div className="recent-notes-list">
            <p className="recent-notes-label">Recent Notes ({allNotes.length})</p>
            {allNotes.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNote(item)}
                className={`recent-note-item ${item.id === noteId ? 'active' : ''}`}
              >
                <div className="recent-note-row">
                  <span className="recent-note-title">
                    {item.title || 'Untitled Note'}
                  </span>
                  {item.pinned && <Pin size={11} className="recent-pin-icon" />}
                </div>
                <span className="recent-note-meta">
                  {item.folder} · {item.updatedAt}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="shortcut-box">
          <span>Quick Save</span>
          <kbd>Ctrl + S</kbd>
        </div>
      </aside>

      {/* Center Writing Canvas */}
      <main className="editor-main">
        {/* Top Action Bar */}
        <header className="editor-topbar">
          <div className="editor-topbar-left">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="mobile-back-btn"
              aria-label="Back"
            >
              <ArrowLeft size={16} />
            </button>

            <div className="editor-breadcrumb">
              <span className="editor-brand-badge">
                <FileText size={14} />
              </span>
              <span className="crumb-muted">NoteFlow</span>
              <span className="crumb-muted">/</span>
              <span className="crumb-active">{folder}</span>
            </div>
          </div>

          <div className="editor-topbar-right">
            <span className={`save-badge ${saveStatus === 'saved' ? 'saved' : 'unsaved'}`}>
              <Clock size={12} />
              {saveStatus === 'saving'
                ? 'Saving...'
                : saveStatus === 'saved'
                ? 'All changes saved'
                : 'Unsaved changes'}
            </span>

            <button
              type="button"
              onClick={() => {
                setPinned(!pinned);
                setSaveStatus('unsaved');
              }}
              className={`editor-icon-btn ${pinned ? 'pinned' : ''}`}
              title={pinned ? 'Unpin note' : 'Pin note'}
            >
              <Pin size={15} />
            </button>

            <button
              type="button"
              onClick={handleDeleteNote}
              className="editor-icon-btn delete"
              title="Delete note"
            >
              <Trash2 size={15} />
            </button>

            <button
              type="button"
              onClick={handleSaveNote}
              className="editor-save-btn"
            >
              <Save size={14} />
              <span>Save Note</span>
            </button>
          </div>
        </header>

        {/* Formatting Toolbar */}
        <div className="format-toolbar">
          <div className="format-btn-group">
            <button
              type="button"
              onClick={() => insertFormat('## ')}
              className="format-btn"
              title="Heading"
            >
              <Heading2 size={15} />
            </button>
            <button
              type="button"
              onClick={() => insertFormat('**', '**')}
              className="format-btn"
              title="Bold"
            >
              <Bold size={15} />
            </button>
            <button
              type="button"
              onClick={() => insertFormat('_', '_')}
              className="format-btn"
              title="Italic"
            >
              <Italic size={15} />
            </button>
            <span className="toolbar-divider" />
            <button
              type="button"
              onClick={() => insertFormat('\n- ')}
              className="format-btn"
              title="Bullet List"
            >
              <List size={15} />
            </button>
            <button
              type="button"
              onClick={() => insertFormat('\n> ')}
              className="format-btn"
              title="Quote"
            >
              <Quote size={15} />
            </button>
            <button
              type="button"
              onClick={() => insertFormat('`', '`')}
              className="format-btn"
              title="Inline Code"
            >
              <Code size={15} />
            </button>
          </div>

          <div className="word-stats">
            <span>{wordCount} words</span>
            <span>·</span>
            <span>{charCount} chars</span>
          </div>
        </div>

        {/* Scrollable Document Sheet */}
        <div className="editor-canvas-scroll">
          <div className={`document-sheet border-${accent}`}>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setSaveStatus('unsaved');
              }}
              placeholder="Note title..."
              className="doc-title-input"
            />

            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                setSaveStatus('unsaved');
              }}
              placeholder="Start writing your thoughts, meeting notes, or ideas..."
              className="doc-body-textarea"
            />

            {/* Action Items / Checklist Section */}
            <div className="doc-checklist-box">
              <div className="doc-checklist-header">
                <span className="doc-checklist-heading">
                  <Sparkles size={14} color="#6c3ce9" />
                  Action Items & Tasks
                </span>
                {checklist.length > 0 && (
                  <span className="doc-checklist-count">
                    {checklist.filter((c) => c.done).length}/{checklist.length} done
                  </span>
                )}
              </div>

              {checklist.length > 0 && (
                <div className="doc-checklist-items">
                  {checklist.map((item) => (
                    <div key={item.id} className="doc-task-row">
                      <button
                        type="button"
                        onClick={() => toggleChecklist(item.id)}
                        className="doc-task-toggle"
                      >
                        {item.done ? (
                          <CheckSquare size={15} color="#6c3ce9" />
                        ) : (
                          <Square size={15} color="#a1a1aa" />
                        )}
                        <span className={item.done ? 'done' : ''}>{item.text}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeChecklist(item.id)}
                        className="doc-task-remove"
                        aria-label="Remove task"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleAddChecklistItem} className="doc-task-form">
                <input
                  type="text"
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  placeholder="Add an action item..."
                  className="doc-task-input"
                />
                <button type="submit" className="doc-task-add-btn">
                  <Plus size={14} /> Add
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>

      {/* Right Properties & Metadata Panel */}
      <aside className="editor-inspector">
        <h3 className="inspector-heading">Note Properties</h3>

        {/* Folder Selector */}
        <div className="inspector-group">
          <label className="inspector-label">
            <Folder size={14} color="#6c3ce9" />
            <span>Folder</span>
          </label>
          <div className="folder-grid">
            {(['Work', 'Personal', 'Ideas'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => {
                  setFolder(f);
                  setSaveStatus('unsaved');
                }}
                className={`folder-pill ${folder === f ? 'active' : ''}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Card Accent Color */}
        <div className="inspector-group">
          <label className="inspector-label">Card Accent</label>
          <div className="inspector-swatches">
            {(['purple', 'amber', 'emerald', 'neutral'] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setAccent(key);
                  setSaveStatus('unsaved');
                }}
                className={`inspector-swatch swatch-${key} ${
                  accent === key ? 'selected' : ''
                }`}
                aria-label={`Accent ${key}`}
              />
            ))}
          </div>
        </div>

        {/* Tags Manager */}
        <div className="inspector-group">
          <label className="inspector-label">
            <Tag size={14} color="#6c3ce9" />
            <span>Tags</span>
          </label>

          <div className="inspector-tags">
            {tags.map((tag) => (
              <span key={tag} className="inspector-tag-chip">
                #{tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="inspector-tag-remove"
                >
                  <X size={11} />
                </button>
              </span>
            ))}
          </div>

          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleAddTag}
            placeholder="Type tag & press Enter..."
            className="inspector-tag-input"
          />
        </div>
      </aside>

      {/* Toast Notification */}
      {toast && (
        <div role="status" className="editor-toast">
          <CheckCircle2 size={14} color="#fbbf24" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};

export default NoteEditor;