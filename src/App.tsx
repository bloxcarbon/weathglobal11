/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import Layout from './components/Layout';
import { motion, AnimatePresence } from 'motion/react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import HomeView from './components/HomeView';
import CryptoView from './components/CryptoView';
import EquitiesView from './components/EquitiesView';
import BillionairesView from './components/BillionairesView';
import AssetProfileView from './components/AssetProfileView';
import AuthView from './components/AuthView';

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location}>
        <Route 
          path="/" 
          element={
            <PageWrapper>
              <HomeView />
            </PageWrapper>
          } 
        />
        <Route 
          path="/auth" 
          element={
            <PageWrapper>
              <AuthView />
            </PageWrapper>
          } 
        />
        <Route 
          path="/crypto" 
          element={
            <PageWrapper>
              <CryptoView />
            </PageWrapper>
          } 
        />
        <Route 
          path="/crypto/:id" 
          element={
            <PageWrapper>
              <AssetProfileView />
            </PageWrapper>
          } 
        />
        <Route 
          path="/equities" 
          element={
            <PageWrapper>
              <EquitiesView />
            </PageWrapper>
          } 
        />
        <Route 
          path="/billionaires" 
          element={
            <PageWrapper>
              <BillionairesView />
            </PageWrapper>
          } 
        />
      </Routes>
    </AnimatePresence>
  );
}

function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20, filter: 'blur(10px)' }}
      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, x: -20, filter: 'blur(10px)' }}
      transition={{ duration: 0.4, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <AnimatedRoutes />
      </Layout>
    </BrowserRouter>
  );
}

