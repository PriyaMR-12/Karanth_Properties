import { Route, Routes } from 'react-router-dom';
import PublicLayout from './components/PublicLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import Home from './pages/Home';
import Properties from './pages/Properties';
import Details from './pages/Details';
import { About, Contact } from './pages/AboutContact';
import { Login, Register } from './pages/Auth';
import { SellerLayout, BuyerLayout, SellerDashboard, BuyerDashboard, SellerProperties, AddProperty, BuyerFavorites, Enquiries, Visits, Profile } from './pages/Dashboards';

export default function App() {
  return <Routes>
    <Route element={<PublicLayout />}>
      <Route index element={<Home />} />
      <Route path="properties" element={<Properties />} />
      <Route path="properties/:id" element={<Details />} />
      <Route path="about" element={<About />} />
      <Route path="contact" element={<Contact />} />
      <Route path="login" element={<Login />} />
      <Route path="register" element={<Register />} />

      <Route element={<ProtectedRoute role="SELLER" />}><Route element={<SellerLayout />}>
        <Route path="seller" element={<SellerDashboard />} />
        <Route path="seller/properties" element={<SellerProperties />} />
        <Route path="seller/properties/new" element={<AddProperty />} />
        <Route path="seller/enquiries" element={<Enquiries />} />
        <Route path="seller/visits" element={<Visits />} />
        <Route path="seller/profile" element={<Profile />} />
      </Route></Route>

      <Route element={<ProtectedRoute role="BUYER" />}><Route element={<BuyerLayout />}>
        <Route path="buyer" element={<BuyerDashboard />} />
        <Route path="buyer/favorites" element={<BuyerFavorites />} />
        <Route path="buyer/enquiries" element={<Enquiries />} />
        <Route path="buyer/visits" element={<Visits />} />
        <Route path="buyer/profile" element={<Profile />} />
      </Route></Route>
    </Route>
  </Routes>;
}
