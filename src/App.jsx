import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import RollupDA from './pages/RollupDA.jsx'
import NamespaceExplorer from './pages/NamespaceExplorer.jsx'
import BlobPublisher from './pages/BlobPublisher.jsx'
import CostCalculator from './pages/CostCalculator.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/namespace" replace />} />
      <Route path="/namespace" element={<Layout><NamespaceExplorer /></Layout>} />
      <Route path="/blob" element={<Layout><BlobPublisher /></Layout>} />
      <Route path="/config" element={<Layout><RollupDA /></Layout>} />
      <Route path="/cost" element={<Layout><CostCalculator /></Layout>} />
      <Route path="*" element={<Navigate to="/namespace" replace />} />
    </Routes>
  )
}
