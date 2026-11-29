import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import Footer from './components/Footer';
import Header from './components/Header';
import LampPill from './components/LampPill';
import PrivacyDialog from './components/PrivacyDialog';
import { useScrollToTop } from './lib/hooks';
import { useLampAttribute } from './lib/lamp';
import { useIsPhone } from './lib/mobile';
import About from './pages/About';
import Booking from './pages/Booking';
import BookingPhone from './pages/BookingPhone';
import EventDemo from './pages/EventDemo';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import Packages from './pages/Packages';
import Privacy from './pages/Privacy';
import SitePlan from './pages/SitePlan';
import Terms from './pages/Terms';

function ScrollToTop() {
  useScrollToTop();
  return null;
}

/**
 * /booking is two screens, not one page at two widths.
 *
 * Round forty-two: "when they click booking, it should redirect them to another
 * separate page designed for mobile only." A phone gets the screen in
 * `BookingPhone` — its own bar, one question at a time, no page hero, no
 * sidebar, no footer band — and a laptop gets the full form. The choice is made
 * here rather than by CSS so the phone screen never ships the desktop markup
 * behind a `display: none`.
 */
function BookingRoute() {
  const isPhone = useIsPhone();
  return isPhone ? <BookingPhone /> : <Booking />;
}

function SiteLayout() {
  // one writer for the lamp's attribute, mounted once for every page
  useLampAttribute();
  const isPhone = useIsPhone();
  const { pathname } = useLocation();
  /* The phone's booking screen is a screen, not a page in the site: it carries
     its own bar and its own footer bar, and the site's header and footer would
     put two bars above and below it. Nothing else on the site is bare. */
  const bare = isPhone && pathname === '/booking';

  return (
    <>
      {!bare && <Header />}
      <main id="main">
        <Outlet />
      </main>
      {!bare && <Footer />}
    </>
  );
}

export default function App() {
  const isPhone = useIsPhone();
  const { pathname } = useLocation();
  const bare = isPhone && pathname === '/booking';

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <ScrollToTop />

      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<Home />} />
          <Route path="packages" element={<Packages />} />
          <Route path="booking" element={<BookingRoute />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="site-map" element={<SitePlan />} />
          {/* the page was called Site plan until round eight; old links keep working */}
          <Route path="site-plan" element={<Navigate to="/site-map" replace />} />
          <Route path="about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="invitation" element={<EventDemo />} />
      </Routes>

      <PrivacyDialog />
      {/* one switch for every route, including the sample invitation, which has
          no header: the blackout needs a way out wherever you are */}
      {/* the lamp switch floats over the page's foot; the booking screen has
          its own bar there and nothing to switch off */}
      {!bare && <LampPill />}
    </>
  );
}
