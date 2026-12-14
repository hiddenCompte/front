
import Signin  from '@/pages/auth/Signin'
import SignUp from '@/pages/auth/Signup'
import { Routes, Route, Navigate } from "react-router"
import AppLayout from '@/layouts/AppLayout'
import Dashboard from './sections/Dashboard'
import LandingPage from './pages/LandingPage'
import CreateCompanyPage from './pages/CreateCompanyPage'
import ProductsPage from './pages/products/ProductsPage'
import ProductFormPage from "@/pages/products/ProductFormPage"



function App() {
   
  return (
   <Routes>
      
      <Route path="/" element={<Navigate to="/landing" replace />} />
      <Route path="/login" element={<Signin />} />
      <Route path="/signup" element={<SignUp />} />
      
      <Route element={<AppLayout />}>
      <Route path="/home" element={<Dashboard />} />
      <Route path="/products" element={<ProductsPage />} />
      <Route path="/products/new" element={<ProductFormPage />} />
      <Route path="/products/:id/edit" element={<ProductFormPage />} />
      </Route>

      <Route path="/landing" element={<LandingPage />} />
      <Route path="/create-company" element={<CreateCompanyPage />} />
   
   </Routes>
  )

}

export default App
