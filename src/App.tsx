import { Loading, onSettled, refresh } from 'solid-js';
import { Router } from './router';
import './styles/index.css';
import { ToastProvider } from './components/Toast/ToastProvider';
import { session } from './features/auth/authApi';

export default function App() {
  const refetch = () => refresh(session);

  onSettled(() => {
    // e2e tests wait for this: before it, the server-rendered page has no event handlers
    document.body.setAttribute("data-test-ready", "")
    window.addEventListener("focus", refetch)
    if (import.meta.env.PROD) navigator.serviceWorker?.register("/sw.js")
    return () => {
      window.removeEventListener("focus", refetch)
    }
  })

  return (
    <Router>
      {(props) => (
        <>
          <Loading fallback={<main>Loading…</main>}>
            <ToastProvider>
              {props.children}
            </ToastProvider>
          </Loading>
        </>
      )}
    </Router>
  );
}
