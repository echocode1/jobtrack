'use client';

import { useEffect } from 'react';
import { ApiRequestError, isServerUnavailable } from '@jobtrack/api-client';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export function ServerToast() {
  useEffect(() => {
    const showApiError = (event: Event) => {
      const error = (event as CustomEvent<unknown>).detail;
      if (!(error instanceof ApiRequestError)) return;
      const message = isServerUnavailable(error)
        ? 'We’ll be right back. The server is temporarily unavailable. Please try again shortly.'
        : error.message;
      toast.error(message, { toastId: `${error.statusCode}:${message}` });
    };
    window.addEventListener('jobtrack:api-error', showApiError);
    return () => window.removeEventListener('jobtrack:api-error', showApiError);
  }, []);

  return (
    <ToastContainer
      position="top-right"
      autoClose={6000}
      newestOnTop
      closeOnClick
      pauseOnFocusLoss
      draggable
      theme="colored"
    />
  );
}
