import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import { JobsList } from './pages/JobsList';
import { JobDetail } from './pages/JobDetail';
import { CandidateDetails } from './pages/CandidateDetails';

function App() {
	return (
		<Router>
			<Routes>
				<Route path="/" element={<JobsList />} />
				<Route path="/jobs/:id" element={<JobDetail />} />
				<Route path="/candidates/:id" element={<CandidateDetails />} />
			</Routes>
		</Router>
	);
}

export default App;
