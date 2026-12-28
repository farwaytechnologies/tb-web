import { useSyncExternalStore } from 'react';
import { dismissFailure, getConnectionState, subscribe } from '../request';
import '../Styles/ComponentsStyle/ConnectionStatus.css';

export default function ConnectionStatus() {
  const state = useSyncExternalStore(subscribe, getConnectionState);
  if (state === 'idle') return null;
  return (
    <div className="tb-connection" role="status" aria-live="polite">
      {state === 'waiting' ? (
        <>
          <span className="tb-connection__spinner" aria-hidden="true" />
          <span>Connecting to TechBorg Learn… This may take a moment.</span>
        </>
      ) : (
        <>
          <span>Some data couldn’t load. Check your connection and refresh when ready.</span>
          <button type="button" onClick={dismissFailure}>Dismiss</button>
        </>
      )}
    </div>
  );
}
