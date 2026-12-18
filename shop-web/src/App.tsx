import { Link, Route, Routes } from 'react-router';
import { Cart } from './pages/Cart/Cart';
import { ProductDetail } from './pages/ProductDetail/ProductDetail';
import { ProductList } from './pages/ProductList/ProductList';

export function App() {
  return (
    <>
      <header className="site-header">
        <Link to="/" className="site-header__brand">
          Shop
        </Link>
        <nav>
          <Link to="/cart">Cart</Link>
        </nav>
      </header>
      <main className="site-main">
        <Routes>
          <Route path="/" element={<ProductList />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </>
  );
}
