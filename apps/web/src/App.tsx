import { Routes, Route } from 'react-router-dom';

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-4xl font-bold text-blue-700">Sindhishohrat</h1>
              <p className="mt-2 text-gray-500">Professional network — coming soon</p>
            </div>
          </div>
        }
      />
    </Routes>
  );
}
