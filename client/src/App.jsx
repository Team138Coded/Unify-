import { Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import ProtectedRoute from './components/routing/ProtectedRoute';
import Home from './pages/Home';
import Explore from './pages/Explore';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import OnboardingTags from './pages/OnboardingTags';
import VendorProfile from './pages/VendorProfile';
import ProductDetail from './pages/ProductDetail';
import Dashboard from './pages/Dashboard';
import AddEditProduct from './pages/AddEditProduct';

const App = () => (
  <>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/explore" element={<Explore />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/vendor/:id" element={<VendorProfile />} />
      <Route path="/product/:id" element={<ProductDetail />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/onboarding" element={<OnboardingTags />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/dashboard/add-product" element={<AddEditProduct />} />
        <Route path="/dashboard/edit-product/:id" element={<AddEditProduct />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    <Toaster
      position="top-center"
      toastOptions={{
        duration: 4000,
        style: {
          background: '#FFFFFF',
          color: '#181C19',
          border: '1px solid #E2DDD5',
          borderRadius: '2px',
          boxShadow: 'none',
          fontFamily: "'DM Sans', sans-serif",
          fontSize: '0.9rem',
        },
      }}
    />
  </>
);

export default App;