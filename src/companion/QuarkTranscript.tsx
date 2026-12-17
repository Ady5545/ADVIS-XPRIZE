import React, { useLayoutEffect, useRef } from 'react';
import type { ChatMessage } from '../App';
import './quark-transcript.css';

export function QuarkTranscript({messages}: {messages: ChatMessage[]}) {
  const log = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (log.current && !log.current.contains(document.activeElement)) log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);
  return <div ref={log} className="workstation-quark-transcript" tabIndex={0} aria-label="Recent conversation" role="region" aria-live="polite" aria-relevant="additions">
    {messages.slice(-6).map((message, index) => (
      <p key={message.timestamp + '-' + message.role} data-kind={message.kind ?? message.role}>
        <strong>{message.role === 'user' ? 'You' : message.kind === 'status' ? 'Status' : message.kind === 'review' ? 'Review' : 'Quark'}:</strong>{' '}
        {message.content}
        {message.source && <small>Source · {message.source}</small>}
      </p>
    ))}
  </div>;
}

export class WorkspaceBoundary extends React.Component<{children: React.ReactNode}, {failed:boolean}> {
  state = {failed:false};
  static getDerivedStateFromError() { return {failed:true}; }
  render() {
    return this.state.failed ? <p role="status">3D rendering is unavailable. Quark’s text controls still work.</p> : this.props.children;
  }
}
