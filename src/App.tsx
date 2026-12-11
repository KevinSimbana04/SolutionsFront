import { AppRouter } from '@/app/router/AppRouter';
import ChatWidget from '@/features/chatbot/components/ChatWidget';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export function App() {
  return (
    <>
      <AppRouter />
      <ChatWidget />
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        theme="auto"
      />
    </>
  );
}
