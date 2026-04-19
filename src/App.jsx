import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import StudentUpload from './pages/StudentUpload';
import MedicalUpload from './pages/MedicalUpload';
import ResultsView from './pages/ResultsView';
import History from './pages/History';
import LoadingOverlay from './pages/LoadingOverlay';

function App() {
  return (
    <div className="app-layout">
      <Navbar />
      <main className="page-container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/student/upload" element={<StudentUpload />} />
          <Route path="/medical/upload" element={<MedicalUpload />} />
          <Route path="/loading" element={<LoadingOverlay />} />
          <Route path="/results/:id?" element={<ResultsView />} />
          <Route path="/history" element={<History />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
