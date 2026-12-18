import React, { useLayoutEffect, useRef, useState } from 'react';
import type { ChatMessage } from '../App';
import './quark-transcript.css';

export function QuarkTranscript({messages}: {messages: ChatMessage[]}) {
  const recent = messages.slice(-6);
  const [offset, setOffset] = useState(0);
  const message = recent[recent.length - 1 - offset] ?? recent[recent.length - 1];
  const [page, setPage] = useState(0);
  const [count, setCount] = useState(1);
  const text = useRef<HTMLDivElement>(null);
  const latest = recent[recent.length - 1];
  useLayoutEffect(() => { setOffset(0); }, [latest]);
  useLayoutEffect(() => {
    const node = text.current!;
    const measure = () => {
      if (!node.clientWidth) return;
      setCount(Math.max(1, Math.round(node.scrollWidth / node.clientWidth)));
      setPage(0);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [message]);

  return <div className="workstation-quark-transcript" aria-label="Recent conversation" role="region">
    <div className="wq-pages">
      <button type="button" aria-label="Previous message" disabled={offset >= recent.length - 1} onClick={() => setOffset(offset + 1)}>‹</button>
      <strong>{message.role === 'user' ? 'You' : message.kind === 'status' ? 'Status' : message.kind === 'review' ? 'Review' : 'Quark'}</strong>
      <button type="button" aria-label="Next message" disabled={!offset} onClick={() => setOffset(offset - 1)}>›</button>
      {count > 1 && <>
        <button type="button" aria-label="Previous page" disabled={!page} onClick={() => setPage(page - 1)}>‹</button>
        <span aria-live="polite">{page + 1} / {count}</span>
        <button type="button" aria-label="Next page" disabled={page + 1 >= count} onClick={() => setPage(page + 1)}>›</button>
      </>}
    </div>
    <div className="wq-reader" aria-live="polite">
      <div ref={text} style={{transform: `translateX(-${page * 100}%)`}}>
        <p data-kind={message.kind ?? message.role}>{message.content}</p>
        {message.source && <small>Source · {message.source}</small>}
      </div>
    </div>
  </div>;
}

export class WorkspaceBoundary extends React.Component<{children: React.ReactNode}, {failed:boolean}> {
  state = {failed:false};
  static getDerivedStateFromError() { return {failed:true}; }
  render() {
    return this.state.failed ? <p role="status">3D rendering is unavailable. Quark’s text controls still work.</p> : this.props.children;
  }
}
