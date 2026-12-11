import Navbar from './Navbar';
import Footer from './Footer';
import AmbientDots from '../ui/AmbientDots';

const Layout = ({ children }) => (
  <div className="layout">
    <AmbientDots />
    <Navbar />
    <main className="layout__main">{children}</main>
    <Footer />
  </div>
);

export default Layout;
