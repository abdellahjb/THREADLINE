import { useRoute } from './router.js';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Toast from './components/Toast.jsx';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import ProductPage from './pages/ProductPage.jsx';
import Wishlist from './pages/Wishlist.jsx';
import Checkout from './pages/Checkout.jsx';
import Orders from './pages/Orders.jsx';
import { About, Contact, Faq, NotFound } from './pages/InfoPages.jsx';

export default function App() {
  const { path, params } = useRoute();
  const [, section, id] = path.split('/');

  let page;
  switch (section) {
    case '': case undefined: page = <Home />; break;
    case 'shop': page = <Shop params={params} />; break;
    case 'product': page = <ProductPage id={id} />; break;
    case 'wishlist': page = <Wishlist />; break;
    case 'checkout': page = <Checkout />; break;
    case 'orders': page = <Orders highlight={id} />; break;
    case 'about': page = <About />; break;
    case 'contact': page = <Contact />; break;
    case 'faq': page = <Faq />; break;
    default: page = <NotFound />;
  }

  return (
    <>
      <Header section={section || ''} params={params} />
      <main className="page">{page}</main>
      <Footer />
      <CartDrawer />
      <Toast />
    </>
  );
}
