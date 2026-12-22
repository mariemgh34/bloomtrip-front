import {BrowserRouter as Router, Routes, Route, Navigate} from 'react-router-dom'
import Login from './pages/Auth/Login';
import SignUp from './pages/Auth/SignUp'
import Home from './pages/home/Home';
import Navbar from './components/Navbar';
import Welcome from "./pages/Welcome";
const App = () => {
  return (
    <div>
  <Router>
    <Routes>
      <Route path="/" element={<Welcome />} />
      
      <Route path='/' element={<Navigate to='/login' />} />
      <Route path='/dashboard' element={<Home />} />
      <Route path='/login' element={<Login />} />
      <Route path='/signup' element={<SignUp />} />
    </Routes>
  </Router>
</div>

  )
}

//Define the Root component to handle the initial redirect
const Root = () => {
  //Check if token exists in local storage
  const isAuthenticated = !!localStorage.getItem("token");
  //Redirect to dashboard if authenticated , otherwise to login
  return isAuthenticated? (
    <Navigate to="/dashboard"/>
  ) : (
        <Navigate to="/login"/>
  );
};

export default App