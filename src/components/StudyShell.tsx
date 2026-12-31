import { BookOpen, Cpu, Menu, Search, X } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode } from 'react';
import type { Lesson } from '../types';
import { LessonNav } from './LessonNav';
import { ProgressSummary } from './ProgressSummary';

interface StudyShellProps {
  lessons: Lesson[];
  activeLessonId: string;
  onSelectLesson: (lessonId: string) => void;
  completedLessonIds?: string[];
  hasSavedProgress?: boolean;
  onClearProgress?: () => void;
  children: ReactNode;
}

export function StudyShell({ lessons, activeLessonId, onSelectLesson, completedLessonIds = [], hasSavedProgress = completedLessonIds.length > 0, onClearProgress = () => undefined, children }: StudyShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const completedCount = completedLessonIds.length;
  const searchResults = searchQuery.trim() ? lessons.filter((lesson) => `${lesson.title} ${lesson.summary}`.toLocaleLowerCase().includes(searchQuery.trim().toLocaleLowerCase())) : [];

  const selectLesson = (lessonId: string) => {
    onSelectLesson(lessonId);
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setSearchQuery('');
  };

  return (
    <div className="app-shell">
      <a className="skip-link" href="#lesson-title">跳到当前课程</a>
      <header className="topbar">
        <a className="brand" href="#lesson-title" aria-label="CUDA 学习工作台首页">
          <span className="brand-mark" aria-hidden="true"><Cpu size={18} strokeWidth={2.2} /></span>
          <span>CUDA<span className="brand-light"> / 学习工作台</span></span>
        </a>
        {searchOpen && (
          <div className="search-popover" role="search">
            <label htmlFor="lesson-search">搜索课程</label>
            <input id="lesson-search" autoFocus value={searchQuery} placeholder="输入主题或章节名称" onChange={(event) => setSearchQuery(event.target.value)} />
            {searchQuery.trim() && <ul className="search-results" aria-label="课程搜索结果">
              {searchResults.length ? searchResults.map((lesson) => <li key={lesson.id}><button onClick={() => selectLesson(lesson.id)} type="button" aria-label={`选择 ${lesson.title}`}><span>{lesson.title}</span><small>{lesson.eyebrow}</small></button></li>) : <li className="search-empty">没有匹配课程</li>}
            </ul>}
          </div>
        )}
        <div className="topbar-actions">
          <span className="profile-chip"><span className="online-dot" />本地学习 · {completedCount}/{lessons.length}</span>
          <button className="icon-button search-trigger" aria-label={searchOpen ? '关闭课程搜索' : '搜索课程'} onClick={() => setSearchOpen((open) => !open)} type="button">
            {searchOpen ? <X size={17} /> : <Search size={17} />}
          </button>
          <button className="icon-button mobile-menu" aria-label={mobileMenuOpen ? '关闭课程菜单' : '打开课程菜单'} aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen((open) => !open)} type="button">
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>
      <div className="workspace">
        <aside className={`sidebar${mobileMenuOpen ? ' mobile-open' : ''}`}>
          <div className="sidebar-heading">学习路径 <span>{String(completedCount).padStart(2, '0')} / {String(lessons.length).padStart(2, '0')}</span></div>
          <LessonNav lessons={lessons} activeLessonId={activeLessonId} onSelect={selectLesson} completedLessonIds={completedLessonIds} />
          <ProgressSummary completedLessonIds={completedLessonIds} totalLessons={lessons.length} hasSavedProgress={hasSavedProgress} onClear={onClearProgress} />
          <div className="sidebar-note"><BookOpen size={16} /><span>内容参考 NVIDIA CUDA Samples</span></div>
        </aside>
        <main className="main-content" id="top">{children}</main>
      </div>
    </div>
  );
}
