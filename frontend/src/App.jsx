/**
 * App.jsx - Root component. Renders the route table and the toast messages.
 */
import AppRoutes from './routes/AppRoutes.jsx';
import Toasts from './components/ui/Toasts.jsx';

export default function App() {
  return (
    <>
      <AppRoutes />
      <Toasts />
    </>
  );
}
