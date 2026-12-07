import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import { BrowserRouter } from 'react-router-dom'

import PasswordGate from '@/components/PasswordGate'
import { LoaderProvider } from '@/module/loader/LoaderContext.tsx'
import { QueryClientProvider } from '@tanstack/react-query'

import { queryClient } from './api/queryClient.ts'
import App from './App.tsx'

import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PasswordGate>
      <BrowserRouter>
        <QueryClientProvider client={queryClient}>
          <LoaderProvider>
            <Toaster />
            <App />
          </LoaderProvider>
        </QueryClientProvider>
      </BrowserRouter>
    </PasswordGate>
  </StrictMode>
)
