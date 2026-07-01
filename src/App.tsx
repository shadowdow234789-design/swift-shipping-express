import { useEffect, useRef, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Header from './sections/Header'
import Hero from './sections/Hero'
import Philosophy from './sections/Philosophy'
import Works from './sections/Works'
import Capabilities from './sections/Capabilities'
import Spatial from './sections/Spatial'
import Footer from './sections/Footer'
import Preloader from './sections/Preloader'
import ServiceDetail from './pages/ServiceDetail'
import Login from './pages/Login'
import AdminDashboard from './pages/AdminDashboard'
import TrackConsignment from './pages/TrackConsignment'

function App() {
  const scrollRef = useRef({ y: 0, speed: 0 })
  const [currentServiceId, setCurrentServiceId] = useState<string | null>(null)

  useEffect(() => {
    let rafId: number
    let prevY = window.scrollY

    const tick = () => {
      const y = window.scrollY
      const delta = y - prevY
      scrollRef.current.y = y
      scrollRef.current.speed = delta
      prevY = y
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)

    return () => cancelAnimationFrame(rafId)
  }, [])

  const handleSelectService = (id: string) => setCurrentServiceId(id)
  const handleBack = () => {
    setCurrentServiceId(null)
    setTimeout(() => {
      document.querySelector('#works')?.scrollIntoView({ behavior: 'auto' })
    }, 0)
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/admin" element={
        <>
          <Header scrollRef={scrollRef} forceLight={true} />
          <AdminDashboard />
          <Footer />
        </>
      } />
      <Route path="/track" element={
        <>
          <Header scrollRef={scrollRef} forceLight={true} />
          <TrackConsignment />
          <Footer />
        </>
      } />
      <Route path="/track/:trackingCode" element={
        <>
          <Header scrollRef={scrollRef} forceLight={true} />
          <TrackConsignment />
          <Footer />
        </>
      } />
      <Route path="*" element={
        <>
          <Preloader />
          <Header scrollRef={scrollRef} forceLight={currentServiceId !== null} />
          {currentServiceId ? (
            <ServiceDetail serviceId={currentServiceId} onBack={handleBack} />
          ) : (
            <main>
              <Spatial />
              <Philosophy />
              <Works scrollRef={scrollRef} onSelectService={handleSelectService} />
              <Capabilities />
              <Hero />
            </main>
          )}
          <Footer />
        </>
      } />
    </Routes>
  )
}

export default App
