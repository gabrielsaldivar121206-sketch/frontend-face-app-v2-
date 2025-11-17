import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AuthFlow from "./pages/AuthFlow";

function App() {
  return (
    <Router>
      <Routes>

        {/* Página principal */}
        <Route path="/" element={<AuthFlow />} />

      </Routes>
    </Router>
  );
}

export default App;
