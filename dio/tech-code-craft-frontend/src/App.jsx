import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router-dom';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Services from './components/Services';
import TecaAssistant from './components/TecaAssistant';
import Process from './components/Process';
import Contact from './components/Contact';
import Footer from './components/Footer';
// import PublicityVideos from './sections/PublicityVideos';
import PortfolioProjects from './sections/PortfolioProjects';

// ========================================
// TCC WORK
// ========================================

import {
  TccWorkAuthProvider,
} from './tccwork/context/TccWorkAuthContext';

import ProtectedTccWorkRoute from './tccwork/components/ProtectedTccWorkRoute';

import TccWorkLayout from './tccwork/layouts/TccWorkLayout';

import TccWorkLogin from './tccwork/pages/Login';
import TccWorkDashboard from './tccwork/pages/Dashboard';
import TccWorkProjects from './tccwork/pages/Projects';
import TccWorkProjectDetail from './tccwork/pages/ProjectDetail';
import TccWorkNewProject from './tccwork/pages/NewProject';

import TccWorkTeam from './tccwork/pages/Team';
import TccWorkTeamMemberDetail from './tccwork/pages/TeamMemberDetail';

import TccWorkCalendar from './tccwork/pages/Calendar';

import TccWorkFinance from './tccwork/pages/Finance';
import TccWorkMarketing from './tccwork/pages/Marketing';

import TccWorkProfile from './tccwork/pages/Profile';
import Sales from './tccwork/pages/Sales';


// ========================================
// WEB PÚBLICA
// ========================================

function PublicWebsite() {
  return (
    <>
      <Navbar />

      <main>
        <Hero />

        <Services />

        {/* <PublicityVideos /> */}

        <PortfolioProjects />

        <TecaAssistant />

        <Process />

        <Contact />
      </main>

      <Footer />
    </>
  );
}


// ========================================
// APP
// ========================================

export default function App() {
  return (
    <BrowserRouter>
      <TccWorkAuthProvider>

        <Routes>

          {/* ========================================
              WEB PÚBLICA
          ======================================== */}

          <Route
            path="/"
            element={
              <Navigate
                to="/inicio"
                replace
              />
            }
          />

          <Route
            path="/inicio"
            element={<PublicWebsite />}
          />


          {/* ========================================
              TCC WORK - LOGIN
          ======================================== */}

          <Route
            path="/tccwork/login"
            element={<TccWorkLogin />}
          />


          {/* ========================================
              TCC WORK - ÁREA PRIVADA
          ======================================== */}

          <Route
            path="/tccwork"
            element={
              <ProtectedTccWorkRoute>
                <TccWorkLayout />
              </ProtectedTccWorkRoute>
            }
          >

            {/* DEFAULT */}

            <Route
              index
              element={
                <Navigate
                  to="dashboard"
                  replace
                />
              }
            />


            {/* PERFIL */}

            <Route
              path="perfil"
              element={<TccWorkProfile />}
            />


            {/* DASHBOARD */}

            <Route
              path="dashboard"
              element={<TccWorkDashboard />}
            />


            {/* PROYECTOS */}

            <Route
              path="proyectos"
              element={<TccWorkProjects />}
            />

            <Route
              path="proyectos/nuevo"
              element={<TccWorkNewProject />}
            />

            <Route
              path="proyectos/:id"
              element={<TccWorkProjectDetail />}
            />


            {/* EQUIPO */}

            <Route
              path="equipo"
              element={<TccWorkTeam />}
            />

            <Route
              path="equipo/:id"
              element={
                <TccWorkTeamMemberDetail />
              }
            />


            {/* CALENDARIO */}

            <Route
              path="calendario"
              element={<TccWorkCalendar />}
            />


            {/* FINANZAS */}

            <Route
              path="finanzas"
              element={<TccWorkFinance />}
            />


            {/* MARKETING */}

            <Route
              path="marketing"
              element={<TccWorkMarketing />}
            />


            {/* VENTAS */}

            <Route
              path="ventas"
              element={<Sales />}
            />

          </Route>


          {/* ========================================
              404
          ======================================== */}

          <Route
            path="*"
            element={
              <Navigate
                to="/inicio"
                replace
              />
            }
          />

        </Routes>

      </TccWorkAuthProvider>
    </BrowserRouter>
  );
}